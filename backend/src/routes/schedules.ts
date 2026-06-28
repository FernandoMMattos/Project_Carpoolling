import { Router } from "express";
import { z } from "zod";
import prisma from "../lib/prisma.js";
import {
  authenticate,
  type AuthRequest,
} from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import type { DayOfWeek } from "../../generated/prisma/enums.js";

const router = Router();

const entrySchema = z.object({
  day_of_week: z.enum([
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
  ]),
  role: z.enum(["DRIVER", "PASSENGER"]),
  departure_time: z.string().regex(/^\d{2}:\d{2}$/),
  return_time: z.string().regex(/^\d{2}:\d{2}$/),
  departure_time_alt: z
    .string()
    .regex(/^\d{2}:\d{2}$/)
    .nullish(),
  return_time_alt: z
    .string()
    .regex(/^\d{2}:\d{2}$/)
    .nullish(),
  biweekly_parity: z.enum(["ODD", "EVEN"]).nullish(),
});

const bodySchema = z.object({ schedules: z.array(entrySchema).min(1) });

router.put(
  "/",
  authenticate,
  validate(bodySchema),
  async (req: AuthRequest, res, next) => {
    const { schedules } = req.body as z.infer<typeof bodySchema>;

    const byDay = new Map<DayOfWeek, Array<z.infer<typeof entrySchema>>>();
    for (const s of schedules) {
      const arr = byDay.get(s.day_of_week) ?? [];
      arr.push(s);
      byDay.set(s.day_of_week, arr);
    }

    try {
      await Promise.all(
        [...byDay.entries()].map(async ([day, entries]) => {
          await prisma.$transaction(async (tx) => {
            await tx.schedule.deleteMany({
              where: { user_id: req.userId!, day_of_week: day as DayOfWeek },
            });
            await tx.schedule.createMany({
              data: entries.map((e) => ({ user_id: req.userId!, ...e })),
            });
          });
        }),
      );

      const result = await prisma.schedule.findMany({
        where: { user_id: req.userId },
      });
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
);

router.get("/", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const schedules = await prisma.schedule.findMany({
      where: { user_id: req.userId },
    });
    res.json(schedules);
  } catch (err) {
    next(err);
  }
});

router.delete("/:day", authenticate, async (req: AuthRequest, res, next) => {
  try {
    await prisma.schedule.deleteMany({
      where: { user_id: req.userId!, day_of_week: req.params.day as DayOfWeek },
    });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
