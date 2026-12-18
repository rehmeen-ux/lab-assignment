import { TaskService } from './taskService.js';
import { LocalStorageRepo } from './repo.js';
import { ensureDemoUser } from './auth.js';

export const taskService = new TaskService(new LocalStorageRepo(), { maxTasks: 20 });

// Vite serves public/tasks.json from the site root.
export async function getTasks() {
  await ensureDemoUser();
  await taskService.loadSeed(import.meta.env.BASE_URL + 'tasks.json');
  return taskService.getAll();
}
