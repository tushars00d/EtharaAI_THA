import { FolderKanban, LayoutDashboard, ListTodo, LogOut } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <h1>Team Task Manager</h1>
          <p>{user?.name} · {user?.role}</p>
        </div>
        <nav>
          <NavLink to="/dashboard"><LayoutDashboard size={18} />Dashboard</NavLink>
          <NavLink to="/projects"><FolderKanban size={18} />Projects</NavLink>
          <NavLink to="/tasks"><ListTodo size={18} />Tasks</NavLink>
        </nav>
        <button className="ghost-button" onClick={() => { logout(); navigate("/login"); }}>
          <LogOut size={18} /> Logout
        </button>
      </aside>
      <main className="content">{children}</main>
    </div>
  );
}
