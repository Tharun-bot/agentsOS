import { Router, type IRouter } from "express";
import { db, conversationsTable, messagesTable, usersTable, documentCitationsTable } from "@workspace/db";
import { count, desc, sql, gte } from "drizzle-orm";
import { authenticate } from "../middlewares/authenticate";

const router: IRouter = Router();

router.get("/analytics/overview", authenticate, async (req, res): Promise<void> => {
  const [{ value: totalConversations }] = await db.select({ value: count() }).from(conversationsTable);
  const [{ value: totalUsers }] = await db.select({ value: count() }).from(usersTable);

  const userMessages = await db
    .select({ value: count() })
    .from(messagesTable)
    .where(sql`role = 'user'`);
  const totalQueries = Number(userMessages[0]?.value || 0);

  const uniqueDocsCited = await db
    .selectDistinct({ documentId: documentCitationsTable.documentId })
    .from(documentCitationsTable);
  const uniqueDocumentsCited = uniqueDocsCited.length;

  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

  const [{ value: queriesThisWeek }] = await db
    .select({ value: count() })
    .from(messagesTable)
    .where(sql`role = 'user' AND created_at >= ${oneWeekAgo.toISOString()}`);

  res.json({
    totalQueries,
    totalConversations: Number(totalConversations),
    totalUsers: Number(totalUsers),
    uniqueDocumentsCited,
    queriesThisWeek: Number(queriesThisWeek),
  });
});

router.get("/analytics/top-documents", authenticate, async (req, res): Promise<void> => {
  const citations = await db
    .select({
      documentId: documentCitationsTable.documentId,
      documentTitle: documentCitationsTable.documentTitle,
      category: documentCitationsTable.category,
      citationCount: count(),
    })
    .from(documentCitationsTable)
    .groupBy(documentCitationsTable.documentId, documentCitationsTable.documentTitle, documentCitationsTable.category)
    .orderBy(desc(count()))
    .limit(10);

  res.json(
    citations.map((c) => ({
      documentId: c.documentId,
      documentTitle: c.documentTitle,
      category: c.category,
      citationCount: Number(c.citationCount),
    }))
  );
});

router.get("/analytics/user-stats", authenticate, async (req, res): Promise<void> => {
  const users = await db.select().from(usersTable);

  const stats = await Promise.all(
    users.map(async (user) => {
      const userConvs = await db
        .select({ value: count() })
        .from(conversationsTable)
        .where(sql`user_id = ${user.id}`);

      const userConvIds = await db
        .select({ id: conversationsTable.id })
        .from(conversationsTable)
        .where(sql`user_id = ${user.id}`);

      let queryCount = 0;
      for (const conv of userConvIds) {
        const [{ value }] = await db
          .select({ value: count() })
          .from(messagesTable)
          .where(sql`conversation_id = ${conv.id} AND role = 'user'`);
        queryCount += Number(value);
      }

      return {
        userId: user.id,
        username: user.username,
        role: user.role,
        queryCount,
        conversationCount: Number(userConvs[0]?.value || 0),
      };
    })
  );

  res.json(stats);
});

router.get("/analytics/daily-queries", authenticate, async (req, res): Promise<void> => {
  const results = await db
    .select({
      date: sql<string>`DATE(created_at)::text`,
      count: count(),
    })
    .from(messagesTable)
    .where(sql`role = 'user' AND created_at >= NOW() - INTERVAL '30 days'`)
    .groupBy(sql`DATE(created_at)`)
    .orderBy(sql`DATE(created_at)`);

  res.json(
    results.map((r) => ({
      date: r.date,
      count: Number(r.count),
    }))
  );
});

export default router;
