import { Router, type IRouter } from "express";
import { authenticate } from "../middlewares/authenticate";
import { getDocumentsForRole } from "../lib/knowledge-base";

const router: IRouter = Router();

router.get("/documents", authenticate, async (req, res): Promise<void> => {
  const role = req.user!.role;
  const docs = getDocumentsForRole(role);

  res.json(
    docs.map((doc) => ({
      id: doc.id,
      title: doc.title,
      category: doc.category,
      roleRequired: doc.roleRequired,
      summary: doc.summary,
      tags: doc.tags,
    }))
  );
});

export default router;
