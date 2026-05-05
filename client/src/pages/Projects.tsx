import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { useAuth } from "../components/AuthContext";
import { api, Project } from "../lib/api";

export function Projects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [error, setError] = useState("");

  async function load() {
    const data = await api<{ projects: Project[] }>("/projects");
    setProjects(data.projects);
  }

  useEffect(() => {
    load();
  }, []);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      await api("/projects", {
        method: "POST",
        body: JSON.stringify({
          name: String(form.get("name")),
          description: String(form.get("description"))
        })
      });
      formElement.reset();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create project");
    }
  }

  return (
    <section className="page">
      <div className="page-title">
        <h2>Projects</h2>
        <p>Create projects, organize teams, and track active work.</p>
      </div>
      {user?.role === "ADMIN" && (
        <form className="inline-form" onSubmit={create}>
          <input name="name" placeholder="Project name" required minLength={2} />
          <input name="description" placeholder="Description" />
          <button type="submit"><Plus size={18} />Create</button>
          {error && <p className="error">{error}</p>}
        </form>
      )}
      <div className="project-grid">
        {projects.map((project) => (
          <Link className="project-card" key={project.id} to={`/projects/${project.id}`}>
            <h3>{project.name}</h3>
            <p>{project.description || "No description yet."}</p>
            <div>
              <span>{project._count?.members ?? project.members.length} members</span>
              <span>{project._count?.tasks ?? 0} tasks</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
