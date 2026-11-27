
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function ProjectTasksPage() {
  const { id } = useParams();

  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("todo");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // GET TASKS
  const fetchTasks = async () => {
    try {
      const res = await fetch(`/api/projects/${id}/tasks`, {
        credentials: "include",
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      setTasks(data.tasks || []);
    } catch (error) {
      setError(error.message);
    }
  };

  useEffect(() => {
    if (id) fetchTasks();
  }, [id]);

  // CREATE TASK
  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/projects/${id}/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          title,
          description,
          status,
          dueDate: dueDate || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      setTitle("");
      setDescription("");
      setStatus("todo");
      setDueDate("");

      await fetchTasks();
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // UPDATE TASK STATUS
  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      await fetchTasks();
    } catch (error) {
      setError(error.message);
    }
  };

  // DELETE TASK
  const handleDelete = async (taskId) => {
    if (!confirm("Are you sure you want to delete this task?")) return;

    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "DELETE",
        credentials: "include",
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      await fetchTasks();
    } catch (error) {
      setError(error.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold">Task Management</h1>
        <p className="text-gray-500 mt-2">
          Create and manage your project tasks.
        </p>

        {error && (
          <p className="bg-red-100 text-red-600 p-3 rounded-lg mt-5">
            {error}
          </p>
        )}

        <div className="bg-white p-6 rounded-xl shadow mt-8">
          <h2 className="text-xl font-semibold mb-4">Create New Task</h2>

          <form onSubmit={handleCreate} className="space-y-4">
            <input
              type="text"
              placeholder="Task title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full border p-3 rounded-lg"
            />

            <textarea
              placeholder="Task description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border p-3 rounded-lg"
            />

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full border p-3 rounded-lg"
            >
              <option value="todo">Todo</option>
              <option value="in-progress">In Progress</option>
              <option value="done">Done</option>
            </select>

            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full border p-3 rounded-lg"
            />

            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Creating..." : "Create Task"}
            </button>
          </form>
        </div>

        <div className="mt-8">
          <h2 className="text-xl font-semibold mb-4">
            My Tasks ({tasks.length})
          </h2>

          {tasks.length === 0 ? (
            <p className="text-gray-500">No tasks found.</p>
          ) : (
            <div className="grid md:grid-cols-2 gap-5">
              {tasks.map((task) => (
                <div
                  key={task._id}
                  className="bg-white p-5 rounded-xl shadow"
                >
                  <h3 className="text-lg font-bold">{task.title}</h3>

                  <p className="text-gray-500 mt-2">
                    {task.description}
                  </p>

                  <p className="text-sm mt-3">
                    Due:{" "}
                    {task.dueDate
                      ? new Date(task.dueDate).toLocaleDateString()
                      : "Not set"}
                  </p>

                  <select
                    value={task.status}
                    onChange={(e) =>
                      handleStatusChange(task._id, e.target.value)
                    }
                    className="w-full border p-2 rounded-lg mt-3"
                  >
                    <option value="todo">Todo</option>
                    <option value="in-progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>

                  <button
                    onClick={() => handleDelete(task._id)}
                    className="mt-4 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
