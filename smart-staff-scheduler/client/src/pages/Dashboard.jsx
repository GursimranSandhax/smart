import { useEffect, useState } from "react";
import api from "../services/api";
import {
  Users,
  ClipboardList,
  Calendar,
  AlertTriangle
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { motion } from "framer-motion";

const COLORS = ["#2563eb", "#059669", "#f59e0b", "#f97316", "#dc2626"];

function StatCard({ title, value, icon: Icon, color, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="card shadow-sm border-0"
    >
      <div className="card-body d-flex justify-content-between align-items-start">
        <div>
          <p className="text-muted mb-1">{title}</p>
          <h2 className="fw-bold">{value}</h2>
        </div>

        <div
          className="rounded-3 d-flex align-items-center justify-content-center"
          style={{
            width: "48px",
            height: "48px",
            backgroundColor: color.bg,
            color: color.text
          }}
        >
          <Icon size={26} />
        </div>
      </div>
    </motion.div>
  );
}

function Dashboard() {
  const [employees, setEmployees] = useState([]);
  const [requirements, setRequirements] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [unfilled, setUnfilled] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    try {
      const empRes = await api.get("/employees");
      const reqRes = await api.get("/requirements");
      const schRes = await api.get("/schedule");

      setEmployees(empRes.data);
      setRequirements(reqRes.data);
      setSchedule(schRes.data);

      setLoading(false);
    } catch (error) {
      console.log(error);
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const totalAssignments = schedule.length;

  const dayDistribution = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday"
  ].map((day) => ({
    day: day.slice(0, 3),
    requirements: requirements
      .filter((r) => r.day === day)
      .reduce((sum, r) => sum + Number(r.requiredStaff || 0), 0),
    assigned: schedule.filter((s) => s.day === day).length
  }));

  const roleDistribution = {};

  employees.forEach((employee) => {
    roleDistribution[employee.role] =
      (roleDistribution[employee.role] || 0) + 1;
  });

  const pieData = Object.entries(roleDistribution).map(([name, value]) => ({
    name,
    value
  }));

  if (loading) {
    return (
      <div className="container mt-4">
        <h3>Loading dashboard...</h3>
      </div>
    );
  }

  return (
    <div className="container mt-4">

      <div className="mb-4">
        <h1 className="fw-bold">Dashboard</h1>
        <p className="text-muted">
          Overview of your workforce scheduling system
        </p>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-md-3">
          <StatCard
            title="Total Employees"
            value={employees.length}
            icon={Users}
            color={{ bg: "#dbeafe", text: "#2563eb" }}
            delay={0}
          />
        </div>

        <div className="col-md-3">
          <StatCard
            title="Staffing Rules"
            value={requirements.length}
            icon={ClipboardList}
            color={{ bg: "#d1fae5", text: "#059669" }}
            delay={0.1}
          />
        </div>

        <div className="col-md-3">
          <StatCard
            title="Scheduled Shifts"
            value={totalAssignments}
            icon={Calendar}
            color={{ bg: "#ede9fe", text: "#7c3aed" }}
            delay={0.2}
          />
        </div>

        <div className="col-md-3">
          <StatCard
            title="Unfilled Shifts"
            value={unfilled.length}
            icon={AlertTriangle}
            color={{ bg: "#fee2e2", text: "#dc2626" }}
            delay={0.3}
          />
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-6">
          <div className="card shadow-sm border-0">
            <div className="card-header bg-white">
              <h5 className="mb-0">Weekly Staffing Overview</h5>
            </div>

            <div className="card-body">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={dayDistribution}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Bar
                    dataKey="requirements"
                    fill="#2563eb"
                    name="Required"
                  />
                  <Bar
                    dataKey="assigned"
                    fill="#059669"
                    name="Assigned"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card shadow-sm border-0">
            <div className="card-header bg-white">
              <h5 className="mb-0">Team by Role</h5>
            </div>

            <div className="card-body">
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      innerRadius={45}
                      dataKey="value"
                      label={({ name, value }) => `${name} (${value})`}
                    >
                      {pieData.map((_, index) => (
                        <Cell
                          key={index}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center text-muted py-5">
                  Add employees to see role distribution
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}

export default Dashboard;