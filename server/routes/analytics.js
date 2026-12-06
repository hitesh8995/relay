import { metrics } from "../services/metrics.js";
import { member } from "../services/membership.js";
export default function mountRoutes(app, db) {
    app.get("/api/workspaces/:id/analytics", async (req, res) => {
        const workspaceId = req.params.id;
        await member(db, workspaceId, req.uid);
        const now = new Date();
        const [tasks, events] = await db.$transaction(
            [
                db.task.findMany({
                    where: { workspaceId },
                    select: {
                        status: true,
                        dueDate: true,
                        assignee: { select: { email: true } },
                    },
                }),
                db.completion.findMany({
                    where: {
                        workspaceId,
                        createdAt: { gte: new Date(+now - 30 * 86400000) },
                    },
                }),
            ],
            { isolationLevel: "RepeatableRead" },
        );
        res.json(metrics(tasks, events, now));
    });
}
