import { z } from "zod";
import { fail } from "../middleware/auth.js";
import { member } from "../services/membership.js";
import { statuses } from "../services/metrics.js";
export default function mountRoutes(app, db, io) {
    const userFields = { id: true, email: true };
    const detail = {
        members: {
            include: { user: { select: userFields } },
            orderBy: { userId: "asc" },
        },
    };
    const title = z.string().trim().min(1).max(180);
    const email = z.string().trim().email().toLowerCase();
    app.get("/api/workspaces", async (req, res) =>
        res.json(
            await db.workspace.findMany({
                where: { members: { some: { userId: req.uid } } },
                include: detail,
                orderBy: { name: "asc" },
            }),
        ),
    );
    app.post("/api/workspaces", async (req, res) =>
        res.status(201).json(
            await db.workspace.create({
                data: {
                    name: title.parse(req.body.name),
                    ownerId: req.uid,
                    members: { create: { userId: req.uid, role: "Admin" } },
                },
                include: detail,
            }),
        ),
    );
    app.post("/api/workspaces/:id/invite", async (req, res) => {
        const id = req.params.id;
        await member(db, id, req.uid, true);
        const data = z
            .object({ email, role: z.enum(["Admin", "Member"]).default("Member") })
            .parse(req.body);
        const user = await db.user.findUnique({ where: { email: data.email } });
        if (!user) fail(404, "Ask your teammate to register first.");
        await db.membership.create({
            data: { workspaceId: id, userId: user.id, role: data.role },
        });
        io.to(id).emit("workspace_updated");
        res.status(201).json({ id: user.id, role: data.role });
    });
    app.put("/api/workspaces/:id/columns", async (req, res) => {
        const id = req.params.id;
        await member(db, id, req.uid, true);
        const labels = z
            .object(Object.fromEntries(statuses.map((s) => [s, title.max(36)])))
            .parse(req.body);
        await db.workspace.update({ where: { id }, data: { labels } });
        io.to(id).emit("workspace_updated");
        res.json(labels);
    });
}
