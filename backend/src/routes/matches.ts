import { Router } from "express";
import {
  authenticate,
  type AuthRequest,
} from "../middleware/auth.middleware.js";
import { findMatches } from "../services/matching.service.js";

const router = Router();

router.get("/", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const matches = await findMatches(req.userId!);
    res.json(matches);
  } catch (err) {
    next(err);
  }
});

export default router;
