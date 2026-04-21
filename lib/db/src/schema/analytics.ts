import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const documentCitationsTable = pgTable("document_citations", {
  id: serial("id").primaryKey(),
  messageId: integer("message_id").notNull(),
  conversationId: integer("conversation_id").notNull(),
  userId: integer("user_id").notNull(),
  documentId: text("document_id").notNull(),
  documentTitle: text("document_title").notNull(),
  category: text("category").notNull().default("general"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertDocumentCitationSchema = createInsertSchema(documentCitationsTable).omit({ id: true, createdAt: true });
export type InsertDocumentCitation = z.infer<typeof insertDocumentCitationSchema>;
export type DocumentCitation = typeof documentCitationsTable.$inferSelect;
