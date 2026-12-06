import React from "react";
import { Draggable } from "@hello-pangea/dnd";
export default function TaskCard({ t, i, moving, ws, setModal }) {
  return (
    <Draggable draggableId={t.id} index={i} key={t.id} isDragDisabled={moving}>
      {(p) => (
        <article ref={p.innerRef} {...p.draggableProps} className="card">
          <div className="flex justify-between items-center">
            <span className={"priority " + t.priority}>{t.priority}</span>
            <span
              {...p.dragHandleProps}
              aria-label={"Drag " + t.title}
              className="handle"
            >
              ⠿
            </span>
          </div>
          <button
            className="taskTitle"
            onClick={() => setModal({ type: "task", id: t.id })}
          >
            {t.title}
          </button>
          <div className="meta">
            {ws.members.find((m) => m.userId === t.assigneeId)?.user.email ??
              "Unassigned"}
            {t.dueDate && (
              <span>Due {new Date(t.dueDate).toLocaleDateString()}</span>
            )}
            {t.subtasks.length > 0 && (
              <span>
                Checklist {t.subtasks.filter((s) => s.isCompleted).length}/
                {t.subtasks.length}
              </span>
            )}
          </div>
        </article>
      )}
    </Draggable>
  );
}
