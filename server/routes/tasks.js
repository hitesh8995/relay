import { z } from "zod";
import { fail } from "../middleware/auth.js";
import { member } from "../services/membership.js";
import { saveTask, title, include } from "../services/taskOrder.js";
export default function mountRoutes(app, db, io) {
    app.get("/api/workspaces/:id/tasks", async (req, res) => {
        await member(db, req.params.id, req.uid);
        res.json(
            await db.task.findMany({
                where: { workspaceId: req.params.id },
                include,
                orderBy: [{ status: "asc" }, { order: "asc" }],
            }),
        );
    });
    // All writers acquire the same workspace row lock before reading or changing a board.
    function mutation(event, action, create = false) {
        return async (req, res) => {
            const workspaceId = create
                ? req.params.id
                : (
                    await db.task.findUnique({
                        where: { id: req.params.id },
                        select: { workspaceId: true },
                    })
                )?.workspaceId;
            if (!workspaceId) fail(404, "Task no longer exists.");
            const result = await db.$transaction(
                async (tx) => {
                    await member(tx, workspaceId, req.uid);
                    await tx.$queryRaw`SELECT id FROM "Workspace" WHERE id = ${workspaceId} FOR UPDATE`;
                    const task = create
                        ? null
                        : await tx.task.findUnique({ where: { id: req.params.id } });
                    if (!create && !task) fail(404, "Task no longer exists.");
                    return action(tx, workspaceId, task, req);
                },
                { timeout: 30000 },
            );
            io.to(workspaceId).emit(event, result);
            res.status(create || req.method === "POST" ? 201 : 200).json(result);
        };
    }
    app.post(
        "/api/workspaces/:id/tasks",
        mutation("task_created", saveTask, true),
    );
    app.put("/api/tasks/:id", mutation("task_updated", saveTask));
    app.delete(
        "/api/tasks/:id",
        mutation("task_deleted", async (tx, workspaceId, task) => {
            await tx.task.delete({ where: { id: task.id } });
            const remaining = await tx.task.findMany({
                where: { workspaceId, status: task.status, order: { gt: task.order } },
                orderBy: { order: "asc" },
            });
            for (const row of remaining)
                await tx.task.update({
                    where: { id: row.id },
                    data: { order: row.order - 1 },
                });
            return { id: task.id, workspaceId };
        }),
    );
    function childChange(action) {
        return mutation("task_updated", async (tx, workspaceId, task, req) => {
            await action(tx, task.id, req);
            return tx.task.findUnique({ where: { id: task.id }, include });
        });
    }
    app.post(
        "/api/tasks/:id/subtasks",
        childChange((tx, taskId, req) =>
            tx.subtask.create({
                data: { taskId, title: title.parse(req.body.title) },
            }),
        ),
    );
    app.put(
        "/api/tasks/:id/subtasks/:sid",
        childChange(async (tx, taskId, req) => {
            const { count } = await tx.subtask.updateMany({
                where: { id: req.params.sid, taskId },
                data: { isCompleted: z.boolean().parse(req.body.isCompleted) },
            });
            if (!count) fail(404, "Checklist item not found.");
        }),
    );
    app.post(
        "/api/tasks/:id/comments",
        childChange((tx, taskId, req) =>
            tx.comment.create({
                data: {
                    taskId,
                    userId: req.uid,
                    content: z.string().trim().min(1).max(3000).parse(req.body.content),
                },
            }),
        ),
    );
}
