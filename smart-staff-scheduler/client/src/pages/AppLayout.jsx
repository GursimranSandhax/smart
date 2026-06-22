import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Calendar,
  LayoutDashboard,
  Settings,
  Users,
  ClipboardList,
  Wand2,
  BarChart3,
  User,
  LogOut
} from "lucide-react";

function AppLayout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();

  const links = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Setup", path: "/setup", icon: Settings },
    { name: "Employees", path: "/employees", icon: Users },
    { name: "Requirements", path: "/requirements", icon: ClipboardList },
    { name: "Schedule Generator", path: "/schedule", icon: Wand2 },
    { name: "Reports", path: "/reports", icon: BarChart3 },
    { name: "Profile", path: "/profile", icon: User }
  ];

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div className="d-flex min-vh-100" style={{ background: "#f8fafc" }}>
      <aside
        className="text-white d-flex flex-column"
        style={{
          width: "280px",
          background: "#0f172a",
          minHeight: "100vh"
        }}
      >
        <div className="p-4 d-flex align-items-center gap-3">
          <div className="bg-primary rounded-3 p-2">
            <Calendar size={24} />
          </div>
          <h4 className="fw-bold mb-0">ShiftSmart</h4>
        </div>

        <nav className="px-3 flex-grow-1">
          {links.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`d-flex align-items-center gap-3 text-decoration-none rounded-4 px-3 py-3 mb-2 ${
                  active ? "bg-primary text-white" : "text-white-50"
                }`}
              >
                <Icon size={22} />
                <span className="fw-semibold">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-top border-secondary">
          <button
            onClick={logout}
            className="btn text-white-50 d-flex align-items-center gap-3"
          >
            <LogOut size={22} />
            Logout
          </button>
        </div>
      </aside>

      <main className="flex-grow-1 p-4">
        {children}
      </main>
    </div>
  );
}

export default AppLayout;