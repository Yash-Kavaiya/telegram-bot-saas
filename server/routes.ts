import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { z } from "zod";
import { storage } from "./storage";
import { insertBotSchema } from "@shared/schema";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";
import { startBot, stopBot, validateToken } from "./telegram";
import OpenAI from "openai";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [
      "text/plain",
      "text/markdown",
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (allowed.includes(file.mimetype) ||
        file.originalname.endsWith(".md") ||
        file.originalname.endsWith(".txt") ||
        file.originalname.endsWith(".pdf") ||
        file.originalname.endsWith(".docx")) {
      cb(null, true);
    } else {
      cb(new Error("Unsupported file type. Please upload PDF, TXT, DOCX, or Markdown files."));
    }
  },
});

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await setupAuth(app);
  registerAuthRoutes(app);
  registerObjectStorageRoutes(app);

  app.get("/api/dashboard/stats", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getDashboardStats(userId);
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/bots", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const bots = await storage.getBotsByUser(userId);
      res.json(bots);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const createBotSchema = z.object({
    name: z.string().min(1, "Name is required").max(100),
    token: z.string().min(10, "Token is required"),
  });

  const updateBotSchema = z.object({
    name: z.string().min(1).max(100).optional(),
    isActive: z.boolean().optional(),
  });

  app.post("/api/bots", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;

      const parsed = createBotSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.errors[0]?.message || "Invalid input" });
      }
      const { name, token } = parsed.data;

      const existing = await storage.getBotByToken(token);
      if (existing) {
        return res.status(400).json({ message: "This bot token is already registered" });
      }

      const validation = await validateToken(token);
      if (!validation.valid) {
        return res.status(400).json({ message: "Invalid bot token. Please check your token from @BotFather." });
      }

      const bot = await storage.createBot({
        userId,
        name: name.trim(),
        token: token.trim(),
        username: validation.username || null,
        isActive: false,
        webhookUrl: null,
      });

      res.status(201).json(bot);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.patch("/api/bots/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const botId = parseInt(req.params.id);

      const parsed = updateBotSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.errors[0]?.message || "Invalid input" });
      }

      const bot = await storage.getBot(botId);
      if (!bot || bot.userId !== userId) {
        return res.status(404).json({ message: "Bot not found" });
      }

      const { isActive, name } = parsed.data;

      if (typeof isActive === "boolean") {
        if (isActive) {
          await startBot(botId);
        } else {
          await stopBot(botId);
        }
      }

      if (name !== undefined) {
        await storage.updateBot(botId, { name });
      }

      const updated = await storage.getBot(botId);
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/bots/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const botId = parseInt(req.params.id);
      const bot = await storage.getBot(botId);

      if (!bot || bot.userId !== userId) {
        return res.status(404).json({ message: "Bot not found" });
      }

      await stopBot(botId);
      await storage.deleteBot(botId);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/documents", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const docs = await storage.getDocumentsByUser(userId);
      res.json(docs);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/documents/upload", isAuthenticated, upload.single("file"), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { botId } = req.body;
      const file = req.file;

      if (!file) return res.status(400).json({ message: "No file uploaded" });
      if (!botId) return res.status(400).json({ message: "Bot ID is required" });

      const bot = await storage.getBot(parseInt(botId));
      if (!bot || bot.userId !== userId) {
        return res.status(404).json({ message: "Bot not found" });
      }

      let textContent = "";
      const ext = file.originalname.split(".").pop()?.toLowerCase() || "";

      if (ext === "txt" || ext === "md") {
        textContent = file.buffer.toString("utf-8");
      } else if (ext === "pdf" || ext === "docx") {
        textContent = file.buffer.toString("utf-8").replace(/[^\x20-\x7E\n\r\t]/g, " ");

        try {
          const extractionResponse = await openai.chat.completions.create({
            model: "gpt-5-mini",
            messages: [
              {
                role: "system",
                content: "You are a document text extractor. Extract and clean up readable text content from the following raw data. Return only the clean text, preserving structure like headers and paragraphs."
              },
              {
                role: "user",
                content: `Extract readable text from this document named "${file.originalname}":\n\n${textContent.substring(0, 8000)}`
              }
            ],
            max_completion_tokens: 4096,
          });
          const extracted = extractionResponse.choices[0]?.message?.content;
          if (extracted) textContent = extracted;
        } catch (err) {
          // Fall back to raw text
        }
      }

      const doc = await storage.createDocument({
        botId: parseInt(botId),
        userId,
        name: file.originalname,
        originalName: file.originalname,
        fileType: file.mimetype,
        fileSize: file.size,
        objectPath: null,
        content: textContent || null,
        status: textContent ? "ready" : "processing",
      });

      res.status(201).json(doc);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/documents/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const docId = parseInt(req.params.id);
      const doc = await storage.getDocument(docId);

      if (!doc || doc.userId !== userId) {
        return res.status(404).json({ message: "Document not found" });
      }

      await storage.deleteDocument(docId);
      res.status(204).send();
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/messages", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const messages = await storage.getMessagesByUser(userId);
      res.json(messages);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  return httpServer;
}
