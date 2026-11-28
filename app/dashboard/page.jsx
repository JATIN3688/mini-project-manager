"use client";

import { useEffect, useState } from "react";

export default function DashboardPage() {
  const [projects, setProjects] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchProjects = async () => {
    try {
      const res = await fetch("/api/projects", {
        credentials: "include",
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      setProjects(data.projects);
    } catch (error) {
      setError(error.message);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ title, description }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      setTitle("");
      setDescription("");
      fetchProjects();
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this project?")) return;

    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      fetchProjects();
    } catch (error) {
      setError(error.message);
    }
  };
  const handleLogout = () => {
    window.location.href = "/login";
  };
  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Project Dashboard
            </h1>

            <p className="text-gray-500 mt-2">
              Manage all your projects in one place.
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="bg-red-600 text-white px-5 py-2.5 rounded-lg hover:bg-red-700"
          >
            Logout
          </button>
        </div>
        {error && (
          <p className="bg-red-100 text-red-600 p-3 rounded-lg mt-5">{error}</p>
        )}

        <div className="bg-white p-6 rounded-xl shadow mt-8">
          <h2 className="text-xl font-semibold mb-4">Create New Project</h2>

          <form onSubmit={handleCreate} className="space-y-4">
            <input
              type="text"
              placeholder="Project title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full border p-3 rounded-lg"
            />

            <textarea
              placeholder="Project description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border p-3 rounded-lg"
            />

            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Creating..." : "Create Project"}
            </button>
          </form>
        </div>

        <div className="mt-8">
          <h2 className="text-xl font-semibold mb-4">
            My Projects ({projects.length})
          </h2>

          {projects.length === 0 ? (
            <p className="text-gray-500">
              No projects found. Create your first project!
            </p>
          ) : (
            <div className="grid md:grid-cols-2 gap-5">
              {projects.map((project) => (
                <div
                  key={project._id}
                  className="bg-white p-5 rounded-xl shadow"
                >
                  <h3 className="text-lg font-bold">{project.title}</h3>

                  <p className="text-gray-500 mt-2">{project.description}</p>
                  <a
                    href={`/dashboard/projects/${project._id}`}
                    className="inline-block mt-4 mr-3 bg-blue-600 text-white px-4 py-2 rounded-lg"
                  >
                    Manage Tasks
                  </a>
                  <button
                    onClick={() => handleDelete(project._id)}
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
