export const statuses = ["Pending", "Processing", "Done"];

export function metrics(tasks, completions, now = new Date()) {
  const counts = Object.fromEntries(statuses.map((s) => [s, 0]));
  const groups = new Map();
  const days = new Map();
  const today = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );
  for (let offset = 29; offset >= 0; offset--) {
    days.set(new Date(today - offset * 86400000).toISOString().slice(0, 10), 0);
  }
  let overdue = 0;
  for (const task of tasks) {
    counts[task.status]++;
    if (task.dueDate && new Date(task.dueDate) < now && task.status !== "Done")
      overdue++;
    const name = task.assignee?.email ?? "Unassigned";
    groups.set(name, (groups.get(name) ?? 0) + 1);
  }
  const dailyTasks = new Map();
  for (const event of completions) {
    const day = new Date(event.createdAt).toISOString().slice(0, 10);
    if (!days.has(day)) continue;
    if (!dailyTasks.has(day)) dailyTasks.set(day, new Set());
    dailyTasks.get(day).add(event.taskId);
  }
  return {
    total: tasks.length,
    pending: counts.Pending,
    processing: counts.Processing,
    completed: counts.Done,
    completionPercentage: tasks.length
      ? Math.round((counts.Done * 100) / tasks.length)
      : 0,
    overdue,
    completedOverTime: Array.from(days, ([date]) => ({
      date,
      count: dailyTasks.get(date)?.size ?? 0,
    })),
    byAssignee: Array.from(groups, ([name, value]) => ({ name, value })),
  };
}
export function place(ids, id, index) {
  const rest = ids.filter((other) => other !== id);
  rest.splice(Math.min(index, rest.length), 0, id);
  return rest;
}
