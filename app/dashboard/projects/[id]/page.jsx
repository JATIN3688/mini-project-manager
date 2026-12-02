
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function ProjectTasksPage() {
  const { id } = useParams();

  const [activeTab, setActiveTab] = useState("all");
  const [tasks, setTasks] = useState([]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("todo");
  const [dueDate, setDueDate] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // EDIT TASK ID
  const [editingTaskId, setEditingTaskId] = useState(null);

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

  // RESET FORM
  const resetForm = () => {
    setTitle("");
    setDescription("");
    setStatus("todo");
    setDueDate("");
    setEditingTaskId(null);
  };

  // CREATE / UPDATE TASK
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const isEditing = Boolean(editingTaskId);

      const url = isEditing
        ? `/api/tasks/${editingTaskId}`
        : `/api/projects/${id}/tasks`;

      const res = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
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

      resetForm();

      await fetchTasks();

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // EDIT TASK
  const handleEdit = (task) => {
    setEditingTaskId(task._id);
    setTitle(task.title);
    setDescription(task.description || "");
    setStatus(task.status);
    setDueDate(task.dueDate ? task.dueDate.slice(0, 10) : "");

    setError("");

    // Scroll to form
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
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

      if (editingTaskId === taskId) {
        resetForm();
      }

    } catch (error) {
      setError(error.message);
    }
  };

  // FILTER TASKS
  const filterTask = tasks.filter((task) =>
    activeTab === "all" ? true : task.status === activeTab
  );

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-5xl mx-auto">

        <h1 className="text-3xl font-bold">
          Task Management
        </h1>

        <p className="text-gray-500 mt-2">
          Create and manage your project tasks.
        </p>

        {error && (
          <p className="bg-red-100 text-red-600 p-3 rounded-lg mt-5">
            {error}
          </p>
        )}

        {/* CREATE / EDIT FORM */}
        <div className="bg-white p-6 rounded-xl shadow mt-8">

          <h2 className="text-xl font-semibold mb-4">
            {editingTaskId ? "Edit Task" : "Create New Task"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">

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

            <div className="flex gap-3">

              <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {loading
                  ? editingTaskId
                    ? "Updating..."
                    : "Creating..."
                  : editingTaskId
                    ? "Save Changes"
                    : "Create Task"}
              </button>

              {editingTaskId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-gray-500 text-white px-6 py-3 rounded-lg hover:bg-gray-600"
                >
                  Cancel
                </button>
              )}

            </div>
          </form>
        </div>

        {/* STATUS TABS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-8">

          {[
            { label: "All Tasks", value: "all" },
            { label: "Todo", value: "todo" },
            { label: "In Progress", value: "in-progress" },
            { label: "Done", value: "done" },
          ].map((tab) => (

            <button
              key={tab.value}
              type="button"
              onClick={() => setActiveTab(tab.value)}
              className={`p-4 rounded-xl font-semibold border transition cursor-pointer ${activeTab === tab.value
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-gray-600 hover:bg-gray-50"
                }`}
            >
              {tab.label}

              <span className="ml-2">
                ({tab.value === "all"
                  ? tasks.length
                  : tasks.filter(
                    (task) => task.status === tab.value
                  ).length}
                )
              </span>

            </button>
          ))}
        </div>

        {/* TASK LIST */}
        <div className="mt-8">

          <h2 className="text-xl font-semibold mb-4">
            {activeTab === "all"
              ? "All Tasks"
              : activeTab === "todo"
                ? "Todo Tasks"
                : activeTab === "in-progress"
                  ? "In Progress Tasks"
                  : "Completed Tasks"}

            {" "}({filterTask.length})
          </h2>

          {filterTask.length === 0 ? (

            <p className="text-gray-500">
              No tasks found.
            </p>

          ) : (

            <div className="grid md:grid-cols-2 gap-5">

              {filterTask.map((task) => (

                <div
                  key={task._id}
                  className="bg-white p-5 rounded-xl shadow"
                >

                  <h3 className="text-lg font-bold">
                    {task.title}
                  </h3>

                  <p className="text-gray-500 mt-2">
                    {task.description}
                  </p>

                  <p className="text-sm mt-3">
                    Due:{" "}
                    {task.dueDate
                      ? new Date(task.dueDate).toLocaleDateString()
                      : "Not set"}
                  </p>

                  <span className="inline-block mt-3 px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-700">
                    {task.status === "todo"
                      ? "Todo"
                      : task.status === "in-progress"
                        ? "In Progress"
                        : "Done"}
                  </span>

                  {/* ACTION BUTTONS */}
                  <div className="flex gap-3 mt-4">

                    <button
                      type="button"
                      onClick={() => handleEdit(task)}
                      className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(task._id)}
                      className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
                    >
                      Delete
                    </button>

                  </div>

                </div>
              ))}

            </div>
          )}
        </div>

      </div>
    </div>
  );
}
