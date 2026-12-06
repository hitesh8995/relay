import test from "node:test";
import assert from "node:assert/strict";
import { metrics, place } from "../server/services/metrics.js";
const now = new Date("2026-12-06T12:00:00Z");
test("due instants use UTC and exclude completed tasks", () => {
    const report = metrics(
        [
            { status: "Processing", dueDate: "2026-12-06T17:29:59+05:30" },
            { status: "Pending", dueDate: now },
            {
                status: "Done",
                dueDate: "2026-12-01T00:00:00Z",
                assignee: { email: "a@test.local" },
            },
        ],
        [
            { taskId: "a", createdAt: now },
            { taskId: "a", createdAt: now },
        ],
        now,
    );
    assert.equal(report.overdue, 1);
    assert.equal(report.completionPercentage, 33);
    assert.equal(report.completedOverTime.at(-1).count, 1);
    assert.equal(report.completedOverTime.length, 30);
    assert.equal(report.byAssignee[0].value, 2);
});
test("empty board has zero percent completion", () =>
    assert.equal(metrics([], [], now).completionPercentage, 0));
test("moving an existing item produces one copy at its new index", () => {
    assert.deepEqual(place(["a", "b", "c"], "a", 1), ["b", "a", "c"]);
    assert.deepEqual(place([], "x", 10), ["x"]);
});
