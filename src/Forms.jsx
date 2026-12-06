import React, { useState, useRef, useEffect } from "react";
import Markdown from "react-markdown";
import { api, stages } from "./store";
export function Dialog({ title, close, children }) {
    const ref = useRef(null);
    useEffect(() => {
        ref.current.showModal();
    }, []);
    return (
        <dialog ref={ref} onCancel={close}>
            <div className="dialogHead">
                <h2>{title}</h2>
                <button type="button" onClick={close} aria-label="Close dialog">
                    ×
                </button>
            </div>
            {children}
        </dialog>
    );
}
export function Form({ submit, children, label }) {
    const [error, setError] = useState(""),
        [busy, setBusy] = useState(false);
    return (
        <form
            onSubmit={async (e) => {
                e.preventDefault();
                const el = e.currentTarget;
                const data = Object.fromEntries(new FormData(el));
                setBusy(true);
                setError("");
                try {
                    await submit(data, el);
                } catch (err) {
                    setError(err.message);
                } finally {
                    setBusy(false);
                }
            }}
        >
            {children}
            {error && <p role="alert">{error}</p>}
            <button className="primary" disabled={busy}>
                {busy ? "Saving…" : label}
            </button>
        </form>
    );
}
export function TaskEditor({ task, ws, stage, close, refresh }) {
    const [preview, setPreview] = useState(false),
        [desc, setDesc] = useState(task?.description ?? ""),
        [del, setDel] = useState(false),
        [error, setError] = useState("");
    const path = "/tasks/" + task?.id;
    const checkDate = task?.dueDate ? new Date(task.dueDate) : null;
    const local = checkDate
        ? new Date(+checkDate - checkDate.getTimezoneOffset() * 60000)
            .toISOString()
            .slice(0, 16)
        : "";
    async function child(suffix, data, method = "POST") {
        await api(path + suffix, method, data);
        await refresh();
    }
    return (
        <Dialog title={task ? "Task details" : "New task"} close={close}>
            <Form
                label={task ? "Save changes" : "Create task"}
                submit={async (d) => {
                    await api(
                        task ? path : "/workspaces/" + ws.id + "/tasks",
                        task ? "PUT" : "POST",
                        {
                            ...d,
                            description: desc,
                            dueDate: d.dueDate ? new Date(d.dueDate).toISOString() : null,
                            assigneeId: d.assigneeId || null,
                        },
                    );
                    await refresh();
                    close();
                }}
            >
                <label>
                    Task title
                    <input
                        name="title"
                        required
                        maxLength={180}
                        defaultValue={task?.title}
                        autoFocus
                    />
                </label>
                <label>
                    Description (Markdown)
                    <textarea
                        value={desc}
                        onChange={(e) => setDesc(e.target.value)}
                        maxLength={16000}
                        placeholder="Use **bold**, lists, or links"
                    />
                </label>
                <button type="button" onClick={() => setPreview(!preview)}>
                    {preview ? "Hide preview" : "Preview formatting"}
                </button>
                {preview && (
                    <article className="markdown">
                        <Markdown>{desc || "No description yet."}</Markdown>
                    </article>
                )}
                <div className="pairs">
                    <label>
                        Status
                        <select name="status" defaultValue={task?.status ?? stage}>
                            {stages.map((s) => (
                                <option key={s} value={s}>
                                    {ws.labels[s]}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label>
                        Priority
                        <select name="priority" defaultValue={task?.priority ?? "Medium"}>
                            {["Low", "Medium", "High"].map((v) => (
                                <option key={v}>{v}</option>
                            ))}
                        </select>
                    </label>
                    <label>
                        Assign to
                        <select name="assigneeId" defaultValue={task?.assigneeId ?? ""}>
                            <option value="">Unassigned</option>
                            {ws.members.map((m) => (
                                <option value={m.userId} key={m.userId}>
                                    {m.user.email}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label>
                        Due (local time)
                        <input type="datetime-local" name="dueDate" defaultValue={local} />
                    </label>
                </div>
            </Form>
            {task && (
                <>
                    <hr />
                    <h3>Checklist</h3>
                    {task.subtasks.map((s) => (
                        <label className="check" key={s.id}>
                            <input
                                type="checkbox"
                                checked={s.isCompleted}
                                onChange={(e) =>
                                    child(
                                        "/subtasks/" + s.id,
                                        { isCompleted: e.target.checked },
                                        "PUT",
                                    ).catch((err) => setError(err.message))
                                }
                            />
                            {s.title}
                        </label>
                    ))}
                    <Form
                        label="Add item"
                        submit={async (d, el) => {
                            await child("/subtasks", d);
                            el.reset();
                        }}
                    >
                        <input
                            aria-label="Checklist item"
                            name="title"
                            required
                            maxLength={180}
                        />
                    </Form>
                    <hr />
                    <h3>Discussion</h3>
                    {task.comments.map((c) => (
                        <article key={c.id} className="comment">
                            <b>{c.user.email}</b>
                            <small>{new Date(c.createdAt).toLocaleString()}</small>
                            <p>{c.content}</p>
                        </article>
                    ))}
                    <Form
                        label="Post comment"
                        submit={async (d, el) => {
                            await child("/comments", d);
                            el.reset();
                        }}
                    >
                        <textarea
                            name="content"
                            aria-label="Comment"
                            required
                            maxLength={3000}
                        />
                    </Form>
                    <hr />
                    {del ? (
                        <div className="flex gap-2">
                            <button
                                className="danger"
                                onClick={async () => {
                                    try {
                                        await api(path, "DELETE");
                                        await refresh();
                                        close();
                                    } catch (e) {
                                        setError(e.message);
                                    }
                                }}
                            >
                                Confirm deletion
                            </button>
                            <button onClick={() => setDel(false)}>Cancel</button>
                        </div>
                    ) : (
                        <button className="danger" onClick={() => setDel(true)}>
                            Delete task
                        </button>
                    )}
                    {error && <p role="alert">{error}</p>}
                </>
            )}
        </Dialog>
    );
}
