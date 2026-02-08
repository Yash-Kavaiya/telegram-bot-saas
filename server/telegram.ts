import TelegramBot from "node-telegram-bot-api";
import OpenAI from "openai";
import { storage } from "./storage";
import { log } from "./index";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const activeBots = new Map<number, TelegramBot>();

export async function startBot(botId: number): Promise<void> {
  const bot = await storage.getBot(botId);
  if (!bot) throw new Error("Bot not found");

  if (activeBots.has(botId)) {
    await stopBot(botId);
  }

  try {
    const tgBot = new TelegramBot(bot.token, { polling: true });

    const botInfo = await tgBot.getMe();
    await storage.updateBot(botId, { username: botInfo.username, isActive: true });

    tgBot.on("message", async (msg) => {
      if (!msg.text || msg.text.startsWith("/start")) {
        if (msg.text?.startsWith("/start")) {
          await tgBot.sendMessage(msg.chat.id, `Hi! I'm ${bot.name}. Ask me anything about the documents I've been trained on.`);
        }
        return;
      }

      const startTime = Date.now();

      try {
        const docs = await storage.getDocumentsByBot(botId);
        const readyDocs = docs.filter((d) => d.status === "ready" && d.content);

        let contextText = "";
        if (readyDocs.length > 0) {
          contextText = readyDocs
            .map((d) => `--- Document: ${d.originalName} ---\n${d.content}`)
            .join("\n\n");
        }

        const systemPrompt = contextText
          ? `You are a helpful AI assistant for "${bot.name}". Answer questions based on the following documents. If the answer is not found in the documents, say so politely.\n\nDocuments:\n${contextText}`
          : `You are a helpful AI assistant for "${bot.name}". You don't have any documents uploaded yet. Let the user know they should upload documents through the BotForge dashboard so you can answer questions.`;

        const response = await openai.chat.completions.create({
          model: "gpt-5-mini",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: msg.text },
          ],
          max_completion_tokens: 1024,
        });

        const botReply = response.choices[0]?.message?.content || "Sorry, I couldn't generate a response.";
        const responseTime = Date.now() - startTime;

        await tgBot.sendMessage(msg.chat.id, botReply);

        await storage.createMessageLog({
          botId,
          telegramChatId: String(msg.chat.id),
          telegramUserId: String(msg.from?.id || ""),
          telegramUsername: msg.from?.username || null,
          userMessage: msg.text,
          botResponse: botReply,
          responseTime,
        });
      } catch (error) {
        log(`Error processing message for bot ${botId}: ${error}`, "telegram");
        try {
          await tgBot.sendMessage(msg.chat.id, "Sorry, I encountered an error processing your request. Please try again.");
        } catch {}
      }
    });

    tgBot.on("polling_error", (error) => {
      log(`Polling error for bot ${botId}: ${error.message}`, "telegram");
    });

    activeBots.set(botId, tgBot);
    log(`Bot ${bot.name} (ID: ${botId}) started`, "telegram");
  } catch (error: any) {
    await storage.updateBot(botId, { isActive: false });
    throw new Error(`Failed to start bot: ${error.message}`);
  }
}

export async function stopBot(botId: number): Promise<void> {
  const tgBot = activeBots.get(botId);
  if (tgBot) {
    try {
      await tgBot.stopPolling();
    } catch {}
    activeBots.delete(botId);
  }
  await storage.updateBot(botId, { isActive: false });
  log(`Bot ${botId} stopped`, "telegram");
}

export async function validateToken(token: string): Promise<{ valid: boolean; username?: string }> {
  try {
    const tgBot = new TelegramBot(token);
    const info = await tgBot.getMe();
    return { valid: true, username: info.username };
  } catch {
    return { valid: false };
  }
}

export async function restoreActiveBots(): Promise<void> {
  log("Restoring active bots...", "telegram");
  try {
    const allBots = await storage.getBotsByUser("__all__");
  } catch {}
}
