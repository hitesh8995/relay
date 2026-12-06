import { z } from "zod";
import { statuses, place } from "./metrics.js";
import { member } from "./membership.js";
const userFields = { id: true, email: true };
const include = {
  subtasks: { orderBy: { id: "asc" } },
  comments: {
    include: { user: { select: userFields } },
    orderBy: { createdAt: "asc" },
  },
};
const title = z.string().trim().min(1).max(180);
const taskFields = z
  .object({
    title,
    description: z.string().max(16000),
    status: z.enum(statuses),
    order: z.number().int().nonnegative().max(2147483646),
    priority: z.enum(["Low", "Medium", "High"]),
    dueDate: z.string().datetime({ offset: true }).nullable(),
    assigneeId: z.string().uuid().nullable(),
  })
  .partial()
  .strict();
async function saveTask(tx, workspaceId, task, req) {
  const fields = taskFields.parse(req.body);
  if (!task) title.parse(fields.title);
  if (fields.assigneeId) await member(tx, workspaceId, fields.assigneeId);
  const status = fields.status ?? task?.status ?? "Pending";
  const changingPosition =
    !task || status !== task.status || fields.order !== undefined;
  let saved;
  if (changingPosition) {
    const lanes = [...new Set([status, task?.status].filter(Boolean))];
    const where = { workspaceId, status: { in: lanes } };
    const rows = await tx.task.findMany({ where, orderBy: { order: "asc" } });
    // Temporary negative positions leave all final non-negative slots available.
    await tx.$executeRaw`UPDATE "Task" SET "order" = -"order" - 1 WHERE "workspaceId" = ${workspaceId} AND status::text IN (${lanes[0]}, ${lanes[1] ?? lanes[0]})`;
    const target = rows.filter((r) => r.status === status).map((r) => r.id);
    const index =
      fields.order ?? (task?.status === status ? task.order : target.length);
    const data = {
      ...fields,
      status,
      order: Math.min(index, target.filter((id) => id !== task?.id).length),
    };
    saved = task
      ? await tx.task.update({ where: { id: task.id }, data })
      : await tx.task.create({ data: { ...data, workspaceId } });
    for (const lane of lanes) {
      const ids = rows
        .filter((r) => r.status === lane && r.id !== saved.id)
        .map((r) => r.id);
      if (lane === status)
        ids.splice(0, ids.length, ...place(ids, saved.id, data.order));
      for (const [order, id] of ids.entries()) {
        if (id !== saved.id)
          await tx.task.update({ where: { id }, data: { order } });
      }
    }
  } else saved = await tx.task.update({ where: { id: task.id }, data: fields });
  if (status === "Done" && task?.status !== "Done")
    await tx.completion.create({ data: { workspaceId, taskId: saved.id } });
  return tx.task.findUnique({ where: { id: saved.id }, include });
}
export { saveTask, title, include };
