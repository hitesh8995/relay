import React from "react";
import { Droppable } from "@hello-pangea/dnd";
import TaskCard from "./TaskCard";
export default function TaskColumn({ stage, rows, ws, moving, setModal }) {
    return (
        <section key={stage} className={"lane " + stage}>
            <div className="laneHead">
                <i />
                <h3>{ws.labels[stage]}</h3>
                <span>{rows.length}</span>
                <button
                    aria-label={"Add task to " + ws.labels[stage]}
                    onClick={() => setModal({ type: "task", stage })}
                >
                    +
                </button>
            </div>
            <Droppable droppableId={stage}>
                {(provided, snap) => (
                    <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={"drop " + (snap.isDraggingOver ? "over" : "")}
                    >
                        {rows.map((t, i) => (
                            <TaskCard key={t.id} {...{ t, i, moving, ws, setModal }} />
                        ))}
                        {provided.placeholder}
                        {!rows.length && (
                            <button
                                className="empty"
                                onClick={() => setModal({ type: "task", stage })}
                            >
                                + Add first task
                            </button>
                        )}
                    </div>
                )}
            </Droppable>
        </section>
    );
}
