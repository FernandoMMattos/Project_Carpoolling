import { Router } from "express";
import { z } from "zod";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../lib/prisma.js";
import { validate } from "../middleware/validate.middleware.js";

const router = Router();
const JWT_SECRET = process.env["JWT_SECRET"]!;

const registerSchema = z.object({
  full_name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  whatsapp: z.string().min(9),
  registration: z.string(),
  course: z.string(),
  semester: z.number().int().min(1).max(12),
  neighborhood: z.string(),
  gender: z.string().optional(),
  gender_preference: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

router.post("/register", validate(registerSchema), async (req, res, next) => {
  const { password, ...data } = req.body as z.infer<typeof registerSchema>;

  try {
    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { ...data, password: hashed },
      select: { id: true, full_name: true, email: true },
    });

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, {
      expiresIn: "7d",
    });
    res.status(201).json({ user, token });
  } catch (err) {
    next(err);
  }
});

router.post("/login", validate(loginSchema), async (req, res, next) => {
  const { email, password } = req.body as z.infer<typeof loginSchema>;

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    const valid = user && (await bcrypt.compare(password, user.password));

    if (!user || !valid) {
      res.status(401).json({ error: "E-mail ou senha invalidos" });
      return;
    }

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, {
      expiresIn: "7d",
    });
    res.json({
      user: { id: user.id, full_name: user.full_name, email: user.email },
      token,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
