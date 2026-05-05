import { FormEvent, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Plus, Trash2, UserPlus } from "lucide-react";
import { useAuth } from "../components/AuthContext";
import { StatusBadge } from "../components/StatusBadge";
import { api, Project, Task, User } from "../lib/api";

export function ProjectDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState<Project | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState("");

  async function load() {
    const [projectData, userData] = await Promise.all([
      api<{ project: Project }>(`/projects/${id}`),
      api<{ users: User[] }>("/users")
    ]);
    setProject(projectData.project);
    setUsers(userData.users);
  }

  useEffect(() => {
    load();
  }, [id]);

  const canManage = user?.role === "ADMIN" || project?.members.some((m) => m.user.id === user?.id && m.role === "ADMIN");
  const memberOptions = project?.members.map((member) => member.user) ?? [];

  async function addMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await api(`/projects/${id}/members`, {
      method: "POST",
      body: JSON.stringify({ userId: String(form.get("userId")), role: String(form.get("role")) })
    });
    await load();
  }

  async function createTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      await api("/tasks", {
        method: "POST",
        body: JSON.stringify({
          title: String(form.get("title")),
          description: String(form.get("description")),
          priority: String(form.get("priority")),
          status: "TODO",
          dueDate: new Date(String(form.get("dueDate"))).toISOString(),
          projectId: id,
          assigneeId: String(form.get("assigneeId")) || null
        })
      });
      formElement.reset();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create task");
    }
  }

  async function updateStatus(task: Task, status: string) {
    await api(`/tasks/${task.id}`, {
      method: "PUT",
      body: JSON.stringify({ status })
    });
    await load();
  }

  async function removeMember(userId: string) {
    await api(`/projects/${id}/members/${userId}`, { method: "DELETE" });
    await load();
  }

  if (!project) return <div className="panel">Loading project...</div>;

  return (
    <section className="page">
      <div className="page-title">
        <h2>{project.name}</h2>
        <p>{project.description}</p>
      </div>
      <div className="dashboard-grid">
        <div className="panel">
          <h3>Team</h3>
          {canManage && (
            <form className="compact-form" onSubmit={addMember}>
              <select name="userId" required>
                <option value="">Select user</option>
                {users.map((candidate) => <option key={candidate.id} value={candidate.id}>{candidate.name}</option>)}
              </select>
              <select name="role" defaultValue="MEMBER">
                <option value="MEMBER">Member</option>
                <option value="ADMIN">Project admin</option>
              </select>
              <button type="submit"><UserPlus size={18} />Add</button>
            </form>
          )}
          <div className="task-list">
            {project.members.map((member) => (
              <div className="task-row" key={member.id}>
                <div><strong>{member.user.name}</strong><p>{member.user.email} · {member.role}</p></div>
                {canManage && member.user.id !== user?.id && (
                  <button className="icon-button" onClick={() => removeMember(member.user.id)} aria-label="Remove member"><Trash2 size={16} /></button>
                )}
              </div>
            ))}
          </div>
        </div>
        <div className="panel">
          <h3>Create task</h3>
          {canManage ? (
            <form className="compact-form" onSubmit={createTask}>
              <input name="title" placeholder="Task title" required />
              <input name="description" placeholder="Description" />
              <select name="assigneeId">
                <option value="">Unassigned</option>
                {memberOptions.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
              </select>
              <select name="priority" defaultValue="MEDIUM">
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
              <input name="dueDate" type="date" required />
              <button type="submit"><Plus size={18} />Create task</button>
              {error && <p className="error">{error}</p>}
            </form>
          ) : <p>Members can update the status of their assigned tasks.</p>}
        </div>
      </div>
      <div className="panel">
        <h3>Tasks</h3>
        <div className="task-list">
          {(project.tasks ?? []).map((task) => (
            <div className="task-row" key={task.id}>
              <div>
                <strong>{task.title}</strong>
                <p>{task.assignee?.name ?? "Unassigned"} · Due {new Date(task.dueDate).toLocaleDateString()}</p>
              </div>
              <StatusBadge status={task.status} />
              <select value={task.status} onChange={(event) => updateStatus(task, event.target.value)}>
                <option value="TODO">Todo</option>
                <option value="IN_PROGRESS">In progress</option>
                <option value="DONE">Done</option>
              </select>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
