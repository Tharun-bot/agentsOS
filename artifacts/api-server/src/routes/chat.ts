import { Router, type IRouter } from "express";
import { db, conversationsTable, messagesTable, documentCitationsTable } from "@workspace/db";
import { eq, and, count, desc } from "drizzle-orm";
import {
  CreateConversationBody,
  SendMessageBody,
  GetConversationParams,
  DeleteConversationParams,
  SendMessageParams,
} from "@workspace/api-zod";
import { authenticate } from "../middlewares/authenticate";
import { searchDocuments, graphExpansion } from "../lib/knowledge-base";
import { ai } from "@workspace/integrations-gemini-ai";

const router: IRouter = Router();

router.get("/chat/conversations", authenticate, async (req, res): Promise<void> => {
  const userId = req.user!.userId;

  const convs = await db
    .select()
    .from(conversationsTable)
    .where(eq(conversationsTable.userId, userId))
    .orderBy(desc(conversationsTable.updatedAt));

  const withCounts = await Promise.all(
    convs.map(async (conv) => {
      const [{ value: msgCount }] = await db
        .select({ value: count() })
        .from(messagesTable)
        .where(eq(messagesTable.conversationId, conv.id));
      return { ...conv, messageCount: Number(msgCount) };
    })
  );

  res.json(withCounts);
});

router.post("/chat/conversations", authenticate, async (req, res): Promise<void> => {
  const parsed = CreateConversationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const userId = req.user!.userId;
  const [conv] = await db
    .insert(conversationsTable)
    .values({ userId, title: parsed.data.title })
    .returning();

  res.status(201).json({ ...conv, messageCount: 0 });
});

router.get("/chat/conversations/:id", authenticate, async (req, res): Promise<void> => {
  const params = GetConversationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const userId = req.user!.userId;
  const [conv] = await db
    .select()
    .from(conversationsTable)
    .where(and(eq(conversationsTable.id, params.data.id), eq(conversationsTable.userId, userId)));

  if (!conv) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }

  const msgs = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.conversationId, conv.id))
    .orderBy(messagesTable.createdAt);

  res.json({
    ...conv,
    messages: msgs.map((m) => ({
      ...m,
      sources: m.sources || null,
      modelUsed: m.modelUsed || null,
    })),
  });
});

router.delete("/chat/conversations/:id", authenticate, async (req, res): Promise<void> => {
  const params = DeleteConversationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const userId = req.user!.userId;
  const [deleted] = await db
    .delete(conversationsTable)
    .where(and(eq(conversationsTable.id, params.data.id), eq(conversationsTable.userId, userId)))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }

  res.sendStatus(204);
});

router.post("/chat/conversations/:id/messages", authenticate, async (req, res): Promise<void> => {
  const paramsRaw = SendMessageParams.safeParse(req.params);
  if (!paramsRaw.success) {
    res.status(400).json({ error: paramsRaw.error.message });
    return;
  }

  const bodyParsed = SendMessageBody.safeParse(req.body);
  if (!bodyParsed.success) {
    res.status(400).json({ error: bodyParsed.error.message });
    return;
  }

  const userId = req.user!.userId;
  const role = req.user!.role;
  const { content: userContent, modelPreference } = bodyParsed.data;
  const conversationId = paramsRaw.data.id;

  const [conv] = await db
    .select()
    .from(conversationsTable)
    .where(and(eq(conversationsTable.id, conversationId), eq(conversationsTable.userId, userId)));

  if (!conv) {
    res.status(404).json({ error: "Conversation not found" });
    return;
  }

  await db.insert(messagesTable).values({ conversationId, role: "user", content: userContent });

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("Access-Control-Allow-Origin", "*");

  const vectorResults = searchDocuments(userContent, role);
  const initialDocIds = vectorResults.map((r) => r.doc.id);
  const graphResults = graphExpansion(userContent, role, initialDocIds);

  const allResults = [...vectorResults, ...graphResults];

  const sources = allResults.map((r) => ({
    documentId: r.doc.id,
    documentTitle: r.doc.title,
    relevanceScore: Math.min(1.0, r.score / 10),
    excerpt: r.excerpt.substring(0, 300),
  }));

  const contextText = allResults.length > 0
    ? allResults
        .map((r) => `[${r.doc.title}]\n${r.excerpt}`)
        .join("\n\n---\n\n")
    : "No specific documents found. Answer based on general knowledge.";

  const prevMessages = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.conversationId, conversationId))
    .orderBy(messagesTable.createdAt);

  const systemPrompt = `You are an enterprise knowledge assistant with Role-Based Access Control. 
The current user has the role: ${role}.
You have access to the following retrieved context from the company knowledge base:

${contextText}

Instructions:
- Answer the user's question using the provided context
- Be precise and cite specific facts from the documents when relevant
- If the context doesn't contain enough information, say so clearly
- Format your response in clear, professional prose
- Do not reveal information from documents the user doesn't have access to`;

  const chatMessages = prevMessages.map((m) => ({
    role: m.role === "assistant" ? "model" as const : "user" as const,
    parts: [{ text: m.content }],
  }));

  chatMessages.unshift({ role: "user", parts: [{ text: systemPrompt }] });
  chatMessages.push({ role: "user", parts: [{ text: userContent }] });

  let fullResponse = "";
  const modelUsed = modelPreference === "llama" ? "local-llama-7b" : "gemini-3.1-pro-preview";

  try {
    if (modelPreference === "llama") {
      res.write(`data: ${JSON.stringify({ content: "[Local Llama 7B mode — using Gemini fallback as local model is not available in this environment]\n\n" })}\n\n`);
    }

    const stream = await ai.models.generateContentStream({
      model: "gemini-3.1-pro-preview",
      contents: chatMessages,
      config: { maxOutputTokens: 8192 },
    });

    for await (const chunk of stream) {
      const text = chunk.text;
      if (text) {
        fullResponse += text;
        res.write(`data: ${JSON.stringify({ content: text })}\n\n`);
      }
    }
  } catch (err) {
    req.log.error({ err }, "LLM streaming error");
    fullResponse = "I encountered an error processing your request. Please try again.";
    res.write(`data: ${JSON.stringify({ content: fullResponse })}\n\n`);
  }

  const [savedMsg] = await db
    .insert(messagesTable)
    .values({
      conversationId,
      role: "assistant",
      content: fullResponse,
      sources: sources.length > 0 ? sources : null,
      modelUsed,
    })
    .returning();

  if (sources.length > 0) {
    await db.insert(documentCitationsTable).values(
      sources.map((s) => ({
        messageId: savedMsg.id,
        conversationId,
        userId,
        documentId: s.documentId,
        documentTitle: s.documentTitle,
        category: allResults.find((r) => r.doc.id === s.documentId)?.doc.category || "general",
      }))
    );
  }

  await db
    .update(conversationsTable)
    .set({ updatedAt: new Date() })
    .where(eq(conversationsTable.id, conversationId));

  res.write(`data: ${JSON.stringify({ done: true, sources, messageId: savedMsg.id })}\n\n`);
  res.end();
});

export default router;
