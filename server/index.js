import "dotenv/config";
import express from "express";
import { createServer } from "node:http";
import { resolve } from "node:path";
import { existsSync } from "node:fs";
import { Server } from "socket.io";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";
import { identity } from "./middleware/auth.js";
import auth from "./routes/auth.js";
import workspaces from "./routes/workspaces.js";
import tasks from "./routes/tasks.js";
import analytics from "./routes/analytics.js";
import { setupSocket } from "./socket.js";
const db = new PrismaClient();
const app = express();
const http = createServer(app);
const io = new Server(http);
app.use(express.json({ limit: "128kb" }));
app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", service: "kanban-api" });
});

auth(app, db);
app.use("/api", (req, res, next) => {
    req.uid = identity(req.get("authorization")?.match(/^Bearer (.+)$/i)?.[1]);
    next();
});
workspaces(app, db, io);
tasks(app, db, io);
analytics(app, db);
setupSocket(io, db);
app.use("/api", (req, res) =>
    res.status(404).json({ error: "Unknown endpoint." }),
);
if (existsSync("dist/index.html")) {
    app.use(express.static("dist"));
    app.get("/{*path}", (req, res) => res.sendFile(resolve("dist/index.html")));
}
app.use((e, req, res, next) => {
    const status =
        e instanceof z.ZodError
            ? 400
            : e.code === "P2002"
                ? 409
                : (e.status ?? 500);
    if (status === 500) console.error(e);
    res.status(status).json({
        error:
            e instanceof z.ZodError
                ? e.issues.map((i) => i.path.join(".") + " " + i.message).join(", ")
                : status === 409
                    ? "Already registered or already a workspace member."
                    : status === 500
                        ? "Server error."
                        : e.message,
    });
});
http.listen(Number(process.env.PORT ?? 4000), () =>
    console.log("Relay API ready"),
);
