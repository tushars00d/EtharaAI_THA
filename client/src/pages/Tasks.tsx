import { useEffect, useState } from "react";
import { StatusBadge } from "../components/StatusBadge";
import { api, Task } from "../lib/api";

export function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);

  async function load() {
    const data = await api<{ tasks: Task[] }>("/tasks");
    setTasks(data.tasks);
  }

  useEffect(() => {
    load();
  }, []);

  async function updateStatus(task: Task, status: string) {
    await api(`/tasks/${task.id}`, {
      method: "PUT",
      body: JSON.stringify({ status })
    });
    await load();
  }

  return (
    <section className="page">
      <div className="page-title">
        <h2>Tasks</h2>
        <p>Review assignments and move work through its lifecycle.</p>
      </div>
      <div className="panel">
        <div className="task-list">
          {tasks.map((task) => (
            <div className="task-row" key={task.id}>
              <div>
                <strong>{task.title}</strong>
                <p>{task.project?.name} · {task.assignee?.name ?? "Unassigned"} · Due {new Date(task.dueDate).toLocaleDateString()}</p>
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
