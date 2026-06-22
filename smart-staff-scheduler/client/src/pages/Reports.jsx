import React, { useEffect, useState } from "react";
import {
  BarChart3,
  TrendingUp,
  Users,
  Clock
} from "lucide-react";
import { motion } from "framer-motion";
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
  Cell,
  Legend,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis
} from "recharts";
import api from "../services/api";

const COLORS = [
  "#2563eb",
  "#059669",
  "#f59e0b",
  "#f97316",
  "#dc2626",
  "#9333ea"
];

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday"
];

const SHIFT_GROUPS = [
  {
    name: "Morning",
    start: 4,
    end: 12
  },
  {
    name: "Afternoon",
    start: 12,
    end: 17
  },
  {
    name: "Evening",
    start: 17,
    end: 24
  }
];

function hourFromTime(time) {
  if (!time) return 0;
  return Number(time.split(":")[0]);
}

function Reports() {
  const [employees, setEmployees] = useState([]);
  const [requirements, setRequirements] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadReports = async () => {
    try {
      const empRes = await api.get("/employees");
      const reqRes = await api.get("/requirements");
      const schRes = await api.get("/schedule");

      setEmployees(empRes.data);
      setRequirements(reqRes.data);
      setSchedules(schRes.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const roleCount = {};
  employees.forEach((employee) => {
    if (!employee.role) return;
    roleCount[employee.role] = (roleCount[employee.role] || 0) + 1;
  });

  const roleData = Object.entries(roleCount).map(([name, value]) => ({
    name,
    value
  }));

  const skillCount = {
    Beginner: 0,
    "Experienced Crew": 0,
    Intermediate: 0,
    Advanced: 0
  };

  employees.forEach((employee) => {
    const skill = employee.skillLevel || "Beginner";
    skillCount[skill] = (skillCount[skill] || 0) + 1;
  });

  const skillData = Object.entries(skillCount)
    .filter(([, value]) => value > 0)
    .map(([name, value]) => ({
      name,
      value
    }));

  const weeklyLoad = DAYS.map((day) => {
    const total = requirements
      .filter((req) => req.day === day)
      .reduce((sum, req) => sum + Number(req.requiredStaff || 0), 0);

    return {
      day: day.slice(0, 3),
      staff: total
    };
  });

  const shiftCoverage = SHIFT_GROUPS.map((shift) => {
    const required = requirements
      .filter((req) => {
        const hour = hourFromTime(req.startTime);
        return hour >= shift.start && hour < shift.end;
      })
      .reduce((sum, req) => sum + Number(req.requiredStaff || 0), 0);

    const available = employees.filter((employee) => {
      if (!Array.isArray(employee.availability)) return false;

      return employee.availability.some((slot) => {
        if (typeof slot !== "object") return false;
        if (!slot.available) return false;

        const startHour = hourFromTime(slot.startTime);
        return startHour >= shift.start && startHour < shift.end;
      });
    }).length;

    return {
      shift: shift.name,
      required,
      available
    };
  });

  const utilizationMap = {};

  schedules.forEach((item) => {
    const name = item.employeeName || item.employee?.name;

    if (!name) return;

    utilizationMap[name] =
      (utilizationMap[name] || 0) + Number(item.hours || 0);
  });

  const utilizationData = employees.slice(0, 10).map((employee) => ({
    name: employee.name?.split(" ")[0] || "Staff",
    assigned: utilizationMap[employee.name] || 0,
    max: employee.maxHours || 40
  }));

  const totalWeeklySlots = requirements.reduce(
    (sum, req) => sum + Number(req.requiredStaff || 0),
    0
  );

  if (loading) {
    return (
      <div>
        <h3>Loading reports...</h3>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4">
        <h1 className="fw-bold">Reports & Analytics</h1>
        <p className="text-muted">
          Insights into your workforce and scheduling performance.
        </p>
      </div>

      <div className="row g-4 mb-4">
        {[
          {
            label: "Total Employees",
            value: employees.length,
            icon: Users,
            color: "text-primary"
          },
          {
            label: "Active Roles",
            value: Object.keys(roleCount).length,
            icon: BarChart3,
            color: "text-success"
          },
          {
            label: "Weekly Slots",
            value: totalWeeklySlots,
            icon: Clock,
            color: "text-info"
          },
          {
            label: "Schedules Created",
            value: schedules.length,
            icon: TrendingUp,
            color: "text-warning"
          }
        ].map((item, index) => (
          <div className="col-6 col-lg-3" key={item.label}>
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              className="card border-0 shadow-sm h-100"
              style={{ borderRadius: "18px" }}
            >
              <div className="card-body p-4">
                <item.icon className={`${item.color} mb-2`} size={24} />
                <h3 className="fw-bold">{item.value}</h3>
                <p className="small text-muted mb-0">{item.label}</p>
              </div>
            </motion.div>
          </div>
        ))}
      </div>

      <div className="row g-4">
        <div className="col-lg-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="card border-0 shadow-sm h-100"
            style={{ borderRadius: "18px" }}
          >
            <div className="card-header bg-white border-0 p-4">
              <h5 className="fw-bold mb-0">Weekly Staffing Load</h5>
            </div>

            <div className="card-body">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={weeklyLoad}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Bar
                    dataKey="staff"
                    fill="#2563eb"
                    radius={[6, 6, 0, 0]}
                    name="Staff Required"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        <div className="col-lg-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="card border-0 shadow-sm h-100"
            style={{ borderRadius: "18px" }}
          >
            <div className="card-header bg-white border-0 p-4">
              <h5 className="fw-bold mb-0">Team by Role</h5>
            </div>

            <div className="card-body">
              {roleData.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={roleData}
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      innerRadius={45}
                      dataKey="value"
                      label={({ name, value }) => `${name} (${value})`}
                    >
                      {roleData.map((_, index) => (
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
                  No role data available.
                </div>
              )}
            </div>
          </motion.div>
        </div>

        <div className="col-lg-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="card border-0 shadow-sm h-100"
            style={{ borderRadius: "18px" }}
          >
            <div className="card-header bg-white border-0 p-4">
              <h5 className="fw-bold mb-0">Shift Coverage</h5>
            </div>

            <div className="card-body">
              <ResponsiveContainer width="100%" height={260}>
                <RadarChart
                  data={shiftCoverage}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                >
                  <PolarGrid />
                  <PolarAngleAxis dataKey="shift" />
                  <PolarRadiusAxis />
                  <Radar
                    name="Required"
                    dataKey="required"
                    stroke="#2563eb"
                    fill="#2563eb"
                    fillOpacity={0.3}
                  />
                  <Radar
                    name="Available"
                    dataKey="available"
                    stroke="#059669"
                    fill="#059669"
                    fillOpacity={0.3}
                  />
                  <Legend />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        <div className="col-lg-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="card border-0 shadow-sm h-100"
            style={{ borderRadius: "18px" }}
          >
            <div className="card-header bg-white border-0 p-4">
              <h5 className="fw-bold mb-0">Skill Distribution</h5>
            </div>

            <div className="card-body">
              {skillData.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={skillData}
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      innerRadius={45}
                      dataKey="value"
                      label={({ name, value }) => `${name} (${value})`}
                    >
                      {skillData.map((_, index) => (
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
                  No skill data available.
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {utilizationData.length > 0 && (
          <div className="col-12">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              className="card border-0 shadow-sm"
              style={{ borderRadius: "18px" }}
            >
              <div className="card-header bg-white border-0 p-4">
                <h5 className="fw-bold mb-0">Employee Utilization</h5>
              </div>

              <div className="card-body">
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={utilizationData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar
                      dataKey="assigned"
                      fill="#2563eb"
                      name="Hours Assigned"
                      radius={[6, 6, 0, 0]}
                    />
                    <Bar
                      dataKey="max"
                      fill="#cbd5e1"
                      name="Max Hours"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Reports;