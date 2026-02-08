import {
  bots, documents, messageLogs,
  type Bot, type InsertBot,
  type Document, type InsertDocument,
  type MessageLog, type InsertMessageLog,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, count, sql } from "drizzle-orm";

export interface IStorage {
  getBotsByUser(userId: string): Promise<Bot[]>;
  getBot(id: number): Promise<Bot | undefined>;
  getBotByToken(token: string): Promise<Bot | undefined>;
  createBot(bot: InsertBot): Promise<Bot>;
  updateBot(id: number, data: Partial<InsertBot>): Promise<Bot>;
  deleteBot(id: number): Promise<void>;

  getDocumentsByUser(userId: string): Promise<Document[]>;
  getDocumentsByBot(botId: number): Promise<Document[]>;
  getDocument(id: number): Promise<Document | undefined>;
  createDocument(doc: InsertDocument): Promise<Document>;
  updateDocument(id: number, data: Partial<InsertDocument>): Promise<Document>;
  deleteDocument(id: number): Promise<void>;

  getMessagesByUser(userId: string): Promise<MessageLog[]>;
  getMessagesByBot(botId: number): Promise<MessageLog[]>;
  createMessageLog(msg: InsertMessageLog): Promise<MessageLog>;

  getDashboardStats(userId: string): Promise<{
    totalBots: number;
    activeBots: number;
    totalDocuments: number;
    totalMessages: number;
    recentMessages: MessageLog[];
    recentBots: Bot[];
  }>;
}

export class DatabaseStorage implements IStorage {
  async getBotsByUser(userId: string): Promise<Bot[]> {
    return db.select().from(bots).where(eq(bots.userId, userId)).orderBy(desc(bots.createdAt));
  }

  async getBot(id: number): Promise<Bot | undefined> {
    const [bot] = await db.select().from(bots).where(eq(bots.id, id));
    return bot;
  }

  async getBotByToken(token: string): Promise<Bot | undefined> {
    const [bot] = await db.select().from(bots).where(eq(bots.token, token));
    return bot;
  }

  async createBot(bot: InsertBot): Promise<Bot> {
    const [created] = await db.insert(bots).values(bot).returning();
    return created;
  }

  async updateBot(id: number, data: Partial<InsertBot>): Promise<Bot> {
    const [updated] = await db.update(bots).set({ ...data, updatedAt: new Date() }).where(eq(bots.id, id)).returning();
    return updated;
  }

  async deleteBot(id: number): Promise<void> {
    await db.delete(messageLogs).where(eq(messageLogs.botId, id));
    await db.delete(documents).where(eq(documents.botId, id));
    await db.delete(bots).where(eq(bots.id, id));
  }

  async getDocumentsByUser(userId: string): Promise<Document[]> {
    return db.select().from(documents).where(eq(documents.userId, userId)).orderBy(desc(documents.createdAt));
  }

  async getDocumentsByBot(botId: number): Promise<Document[]> {
    return db.select().from(documents).where(eq(documents.botId, botId));
  }

  async getDocument(id: number): Promise<Document | undefined> {
    const [doc] = await db.select().from(documents).where(eq(documents.id, id));
    return doc;
  }

  async createDocument(doc: InsertDocument): Promise<Document> {
    const [created] = await db.insert(documents).values(doc).returning();
    return created;
  }

  async updateDocument(id: number, data: Partial<InsertDocument>): Promise<Document> {
    const [updated] = await db.update(documents).set(data).where(eq(documents.id, id)).returning();
    return updated;
  }

  async deleteDocument(id: number): Promise<void> {
    await db.delete(documents).where(eq(documents.id, id));
  }

  async getMessagesByUser(userId: string): Promise<MessageLog[]> {
    const userBots = await db.select({ id: bots.id }).from(bots).where(eq(bots.userId, userId));
    if (userBots.length === 0) return [];
    const botIds = userBots.map((b) => b.id);
    return db.select().from(messageLogs)
      .where(sql`${messageLogs.botId} IN (${sql.join(botIds.map(id => sql`${id}`), sql`, `)})`)
      .orderBy(desc(messageLogs.createdAt))
      .limit(200);
  }

  async getMessagesByBot(botId: number): Promise<MessageLog[]> {
    return db.select().from(messageLogs).where(eq(messageLogs.botId, botId)).orderBy(desc(messageLogs.createdAt)).limit(200);
  }

  async createMessageLog(msg: InsertMessageLog): Promise<MessageLog> {
    const [created] = await db.insert(messageLogs).values(msg).returning();
    return created;
  }

  async getDashboardStats(userId: string) {
    const userBots = await this.getBotsByUser(userId);
    const activeBots = userBots.filter((b) => b.isActive).length;

    const userDocs = await this.getDocumentsByUser(userId);

    let totalMessages = 0;
    let recentMessages: MessageLog[] = [];
    if (userBots.length > 0) {
      const botIds = userBots.map((b) => b.id);
      const [msgCount] = await db.select({ count: count() }).from(messageLogs)
        .where(sql`${messageLogs.botId} IN (${sql.join(botIds.map(id => sql`${id}`), sql`, `)})`);
      totalMessages = msgCount?.count || 0;

      recentMessages = await db.select().from(messageLogs)
        .where(sql`${messageLogs.botId} IN (${sql.join(botIds.map(id => sql`${id}`), sql`, `)})`)
        .orderBy(desc(messageLogs.createdAt))
        .limit(10);
    }

    return {
      totalBots: userBots.length,
      activeBots,
      totalDocuments: userDocs.length,
      totalMessages,
      recentMessages,
      recentBots: userBots.slice(0, 5),
    };
  }
}

export const storage = new DatabaseStorage();
