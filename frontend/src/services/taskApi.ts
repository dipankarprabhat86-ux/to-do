
const API_URL = `${import.meta.env.VITE_API_URL}/api/tasks`;

export interface Task {
  _id: string;
  title: string;
  completed: boolean;
  priority: "High" | "Medium" | "Low";
  category: string;
  description: string;
  dueDate?: string;
}

// Shared headers with JWT authentication
function getHeaders(): HeadersInit {
  const token = localStorage.getItem("taskflow_token");

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// GET all tasks
export async function getTasks(): Promise<Task[]> {
  const response = await fetch(API_URL, {
    headers: getHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch tasks");
  }

  return data;
}

// CREATE task
export async function createTask(
  task: Omit<Task, "_id">
): Promise<Task> {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(task),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to create task");
  }

  return data;
}

// UPDATE task
export async function updateTask(
  id: string,
  task: Partial<Task>
): Promise<Task> {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(task),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update task");
  }

  return data;
}

// DELETE task
export async function deleteTask(id: string): Promise<void> {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: getHeaders(),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to delete task");
  }
}
