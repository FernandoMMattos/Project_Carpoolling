import "dotenv/config";
import express from "express";
import cors from "cors";
import authRouter from "./routes/auth.js";
import usersRouter from "./routes/users.js";
import schedulesRouter from "./routes/schedules.js";
import matchesRouter from "./routes/matches.js";

const app = express();
const PORT = process.env["PORT"] ?? 3001;

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/schedules", schedulesRouter);
app.use("/api/matches", matchesRouter);

app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error(err);
    res.status(500).json({ error: "Erro interno do servidor" });
  },
);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
