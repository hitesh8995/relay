import jwt from "jsonwebtoken";
import { z } from "zod";
import { identity } from "./middleware/auth.js";
import { member } from "./services/membership.js";
export function setupSocket(io, db) {
    io.use((socket, next) => {
        try {
            socket.data.token = socket.handshake.auth.token;
            socket.data.uid = identity(socket.data.token);
            next();
        } catch (e) {
            next(e);
        }
    });
    io.on("connection", (socket) => {
        const timer = setTimeout(
            () => socket.disconnect(true),
            Math.max(1, jwt.decode(socket.data.token).exp * 1000 - Date.now()),
        );
        socket.on("disconnect", () => clearTimeout(timer));
        socket.on("join_workspace", async (id, ack) => {
            try {
                await member(db, z.string().uuid().parse(id), socket.data.uid);
                for (const room of socket.rooms)
                    if (room !== socket.id) socket.leave(room);
                await socket.join(id);
                if (typeof ack === "function") ack({ ok: true });
            } catch {
                if (typeof ack === "function") ack({ ok: false });
            }
        });
    });
}
