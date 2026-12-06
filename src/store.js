import { configureStore, createSlice } from "@reduxjs/toolkit";
export const stages = ["Pending", "Processing", "Done"];
const board = createSlice({
    name: "board",
    initialState: { tasks: [], analytics: null },
    reducers: {
        snapshot(state, { payload }) {
            state.tasks = payload.tasks;
            state.analytics = payload.analytics;
        },
        move(state, { payload: { id, status, order } }) {
            const task = state.tasks.find((item) => item.id === id);
            if (!task) return;
            const original = task.status;
            for (const lane of new Set([original, status])) {
                const items = state.tasks
                    .filter((t) => t.status === lane && t.id !== id)
                    .sort((a, b) => a.order - b.order);
                if (lane === status) items.splice(order, 0, task);
                items.forEach((t, i) => {
                    t.order = i;
                });
            }
            task.status = status;
        },
    },
});
export const { snapshot, move } = board.actions;
export const store = configureStore({ reducer: { board: board.reducer } });
export async function api(path, method = "GET", data) {
    const token = JSON.parse(
        sessionStorage.getItem("relay-session") ?? "null",
    )?.token;
    const res = await fetch("/api" + path, {
        method,
        headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: "Bearer " + token }),
        },
        body: data === undefined ? undefined : JSON.stringify(data),
    });
    const body = await res.json();
    if (!res.ok) {
        if (res.status === 401 && token)
            window.dispatchEvent(new Event("session-expired"));
        throw Error(body.error || "Request failed");
    }
    return body;
}
