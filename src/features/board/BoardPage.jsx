import React from "react";
import { DragDropContext } from "@hello-pangea/dnd";
import { stages } from "./boardSlice";
import TaskColumn from "./TaskColumn";
export default function BoardPage({ tasks, ws, moving, setModal, drop }) {
  const completed = tasks.filter((task) => task.status === "Done").length;
  const percent = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
  return (
    <>
      <div className="toolbar">
        <div>
          <h1>Task board</h1>
          <p>
            {tasks.length} {tasks.length === 1 ? "task" : "tasks"} in this workspace
          </p>
        </div>
        <button
          className="primary"
          onClick={() => setModal({ type: "task", stage: "Pending" })}
        >
          + New task
        </button>
      </div>
      <section className="board-progress" aria-label="Workspace progress">
        <div>
          <strong>Board progress</strong>
          <span>{completed} of {tasks.length} tasks complete</span>
        </div>
        <progress aria-label="Tasks complete" value={percent} max={100} />
        <b>{percent}%</b>
      </section>
      <DragDropContext onDragEnd={drop}>
        <div className="lanes">
          {stages.map((stage) => {
            const rows = tasks
              .filter((t) => t.status === stage)
              .sort((a, b) => a.order - b.order);
            return (
              <TaskColumn
                key={stage}
                {...{ stage, rows, ws, moving, setModal }}
              />
            );
          })}
        </div>
      </DragDropContext>
    </>
  );
}
