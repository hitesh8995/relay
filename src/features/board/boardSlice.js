import { createSlice } from "@reduxjs/toolkit";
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
export default board.reducer;
