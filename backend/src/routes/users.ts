import { Router } from "express";
import { z } from "zod";
import prisma from "../lib/prisma.js";
import {
  authenticate,
  type AuthRequest,
} from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

const router = Router();

const updateSchema = z.object({
  full_name: z.string().min(2).optional(),
  gender: z.string().optional(),
  whatsapp: z.string().optional(),
  course: z.string().optional(),
  semester: z.number().int().min(1).max(12).optional(),
  neighborhood: z.string().optional(),
  accepted_neighborhoods: z.array(z.string()).optional(),
  gender_preference: z.string().optional(),
});

router.get("/me", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const user = await prisma.user.findUniqueOrThrow({
      where: { id: req.userId },
      select: {
        id: true,
        full_name: true,
        email: true,
        gender: true,
        whatsapp: true,
        registration: true,
        course: true,
        semester: true,
        neighborhood: true,
        accepted_neighborhoods: true,
        schedules: true,
        gender_preference: true,
      },
    });
    res.json(user);
  } catch (err) {
    next(err);
  }
});

router.put(
  "/me",
  authenticate,
  validate(updateSchema),
  async (req: AuthRequest, res, next) => {
    try {
      const user = await prisma.user.update({
        where: { id: req.userId },
        data: req.body,
        select: {
          id: true,
          full_name: true,
          email: true,
          neighborhood: true,
        },
      });
      res.json(user);
    } catch (err) {
      next(err);
    }
  },
);

export default router;
