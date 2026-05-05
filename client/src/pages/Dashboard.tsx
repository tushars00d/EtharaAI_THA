import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, FolderKanban, ListChecks } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api, Task } from "../lib/api";
import { StatusBadge } from "../components/StatusBadge";

type DashboardData = {
  stats: { projects: number; tasks: number; overdue: number };
  byStatus: Array<{ status: string; count: number }>;
  recentTasks: Task[];
};

export function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    api<DashboardData>("/dashboard").then(setData);
  }, []);

  if (!data) return <div className="panel">Loading dashboard...</div>;

  return (
    <section className="page">
      <div className="page-title">
        <h2>Dashboard</h2>
        <p>Track project load, task status, and overdue work.</p>
      </div>
      <div className="stats-grid">
        <div className="stat"><FolderKanban /><span>{data.stats.projects}</span><p>Projects</p></div>
        <div className="stat"><ListChecks /><span>{data.stats.tasks}</span><p>Tasks</p></div>
        <div className="stat"><AlertTriangle /><span>{data.stats.overdue}</span><p>Overdue</p></div>
        <div className="stat"><CheckCircle2 /><span>{data.byStatus.find((x) => x.status === "DONE")?.count ?? 0}</span><p>Done</p></div>
      </div>
      <div className="dashboard-grid">
        <div className="panel">
          <h3>Status overview</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data.byStatus}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="status" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="panel">
          <h3>Recent tasks</h3>
          <div className="task-list">
            {data.recentTasks.map((task) => (
              <div className="task-row" key={task.id}>
                <div>
                  <strong>{task.title}</strong>
                  <p>{task.project?.name} · {task.assignee?.name ?? "Unassigned"}</p>
                </div>
                <StatusBadge status={task.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
