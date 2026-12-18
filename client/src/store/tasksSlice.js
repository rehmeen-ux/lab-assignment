import { createSlice } from '@reduxjs/toolkit';

const tasksSlice = createSlice({
  name: 'tasks',
  initialState: { items: [] },
  reducers: {
    setTasks(state, action) {
      state.items = action.payload;
    },
    addTask(state, action) {
      state.items.push(action.payload);
    },
    toggleDone(state, action) {
      const task = state.items.find(item => item.id === action.payload);
      if (task) task.done = !task.done;
    },
    removeTask(state, action) {
      state.items = state.items.filter(task => task.id !== action.payload);
    },
  },
});
export const { setTasks, addTask, toggleDone, removeTask } = tasksSlice.actions;
export default tasksSlice.reducer;
