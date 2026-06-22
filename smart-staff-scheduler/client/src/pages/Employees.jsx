import React, { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Users,
  Clock,
  Star,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import api from "../services/api";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday"
];

const ROLES = [
  "Crew Member",
  "Shift Manager",
  "Manager",
  "McCafe Barista",
  "Drive Thru Crew",
  "Production Crew",
  "Maintenance",
  "Kitchen Staff",
  "Cashier",
  "Team Lead"
];

const SKILL_LEVELS = [
  "Beginner",
  "Experienced Crew",
  "Intermediate",
  "Advanced"
];

function defaultAvailability() {
  return DAYS.map((day) => ({
    day,
    available: day === "Monday",
    startTime: "09:00",
    endTime: "17:00"
  }));
}

function Employees() {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "",
    skillLevel: "Experienced Crew",
    maxHours: 40,
    minHours: 0,
    availability: defaultAvailability()
  });

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    const res = await api.get("/employees");
    setEmployees(res.data);
  };

  const filtered = employees.filter((emp) => {
    const matchesSearch =
      emp.name?.toLowerCase().includes(search.toLowerCase()) ||
      emp.role?.toLowerCase().includes(search.toLowerCase());

    const matchesRole = roleFilter === "all" || emp.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  const openAdd = () => {
    setEditingEmployee(null);
    setForm({
      name: "",
      email: "",
      role: "",
      skillLevel: "Experienced Crew",
      maxHours: 40,
      minHours: 0,
      availability: defaultAvailability()
    });
    setDialogOpen(true);
  };

  const normalizeAvailability = (availability) => {
    if (!Array.isArray(availability)) return defaultAvailability();

    if (availability.length > 0 && typeof availability[0] === "object") {
      return DAYS.map((day) => {
        const found = availability.find((item) => item.day === day);
        return (
          found || {
            day,
            available: false,
            startTime: "09:00",
            endTime: "17:00"
          }
        );
      });
    }

    return DAYS.map((day) => {
      const isAvailable = availability.some((slot) =>
        String(slot).startsWith(day)
      );

      return {
        day,
        available: isAvailable,
        startTime: "09:00",
        endTime: "17:00"
      };
    });
  };

  const openEdit = (emp) => {
    setEditingEmployee(emp);

    setForm({
      name: emp.name || "",
      email: emp.email || "",
      role: emp.role || "",
      skillLevel: emp.skillLevel || "Experienced Crew",
      maxHours: emp.maxHours || 40,
      minHours: emp.minHours || 0,
      availability: normalizeAvailability(emp.availability)
    });

    setDialogOpen(true);
  };

  const updateAvailability = (day, field, value) => {
    setForm((prev) => ({
      ...prev,
      availability: prev.availability.map((item) =>
        item.day === day ? { ...item, [field]: value } : item
      )
    }));
  };

  const calculateHours = (start, end) => {
    const [sh, sm] = start.split(":").map(Number);
    const [eh, em] = end.split(":").map(Number);

    const startMinutes = sh * 60 + sm;
    const endMinutes = eh * 60 + em;

    return Math.max(0, (endMinutes - startMinutes) / 60);
  };

  const saveEmployee = async (e) => {
    e.preventDefault();

    const payload = {
      name: form.name,
      email: form.email,
      role: form.role,
      skillLevel: form.skillLevel,
      maxHours: Number(form.maxHours),
      minHours: Number(form.minHours),
      availability: form.availability,
      preferredShifts: form.availability
        .filter((item) => item.available)
        .map((item) => `${item.day} ${item.startTime}-${item.endTime}`)
    };

    if (editingEmployee) {
      await api.put(`/employees/${editingEmployee._id}`, payload);
    } else {
      await api.post("/employees", payload);
    }

    setDialogOpen(false);
    fetchEmployees();
  };

  const deleteEmployee = async () => {
    await api.delete(`/employees/${deleteTarget._id}`);
    setDeleteTarget(null);
    fetchEmployees();
  };

  return (
    <div>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h1 className="fw-bold mb-1">Employees</h1>
          <p className="text-muted mb-0">{employees.length} team members</p>
        </div>

        <button className="btn btn-primary px-4" onClick={openAdd}>
          <Plus size={18} className="me-2" />
          Add Employee
        </button>
      </div>

      <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: "18px" }}>
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-8">
              <div className="input-group">
                <span className="input-group-text bg-white border-end-0">
                  <Search size={18} />
                </span>
                <input
                  className="form-control border-start-0"
                  placeholder="Search employees..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="col-md-4">
              <select
                className="form-select"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <option value="all">All Roles</option>
                {ROLES.map((role) => (
                  <option key={role}>{role}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card border-0 shadow-sm text-center p-5">
          <Users size={50} className="mx-auto text-muted mb-3" />
          <h5>No employees found</h5>
          <p className="text-muted">Add your first team member to get started.</p>
          <button className="btn btn-primary mx-auto" onClick={openAdd}>
            <Plus size={18} className="me-2" />
            Add Employee
          </button>
        </div>
      ) : (
        <div className="row g-4">
          <AnimatePresence>
            {filtered.map((emp, index) => (
              <div className="col-md-6 col-lg-4" key={emp._id}>
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.04 }}
                  className="card border-0 shadow-sm h-100"
                  style={{ borderRadius: "18px" }}
                >
                  <div className="card-body p-4">
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <div
                        className="bg-primary-subtle text-primary rounded-4 d-flex align-items-center justify-content-center fw-bold fs-4"
                        style={{ width: "52px", height: "52px" }}
                      >
                        {emp.name?.[0]?.toUpperCase()}
                      </div>

                      <div className="d-flex gap-1">
                        <button className="btn btn-sm btn-light" onClick={() => openEdit(emp)}>
                          <Pencil size={15} />
                        </button>
                        <button className="btn btn-sm btn-light text-danger" onClick={() => setDeleteTarget(emp)}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    <h5 className="fw-bold mb-1">{emp.name}</h5>
                    <p className="text-muted mb-1">{emp.role}</p>
                    {emp.email && <p className="small text-muted mb-3">{emp.email}</p>}

                    <div className="d-flex flex-wrap gap-2 mb-3">
                      <span className="badge rounded-pill bg-primary-subtle text-primary px-3 py-2">
                        <Star size={13} className="me-1" />
                        {emp.skillLevel}
                      </span>

                      <span className="badge rounded-pill bg-light text-dark px-3 py-2">
                        <Clock size={13} className="me-1" />
                        {emp.maxHours || 40}h/wk
                      </span>
                      <span className="badge rounded-pill bg-light text-dark px-3 py-2">
  Min {emp.minHours || 0}h/wk
</span>
                    </div>

                    <small className="text-muted">
                      {Array.isArray(emp.availability)
                        ? emp.availability.filter((a) =>
                            typeof a === "object" ? a.available : true
                          ).length
                        : 0}{" "}
                      available slots
                    </small>
                  </div>
                </motion.div>
              </div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {dialogOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ background: "rgba(15,23,42,0.65)", zIndex: 3000 }}
        >
          <div
            className="card border-0 shadow-lg"
            style={{
              width: "100%",
              maxWidth: "820px",
              maxHeight: "88vh",
              overflowY: "auto",
              borderRadius: "22px"
            }}
          >
            <div className="card-header bg-white border-0 d-flex justify-content-between align-items-center p-4">
              <h5 className="fw-bold mb-0">
                {editingEmployee ? "Edit Employee" : "Add Employee"}
              </h5>

              <button className="btn btn-light btn-sm" onClick={() => setDialogOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={saveEmployee}>
              <div className="card-body p-4">
                <div className="row g-3 mb-4">
                  <div className="col-md-6">
                    <label className="form-label">Name *</label>
                    <input
                      className="form-control"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Role / Station *</label>
                    <select
                      className="form-select"
                      value={form.role}
                      onChange={(e) => setForm({ ...form, role: e.target.value })}
                      required
                    >
                      <option value="">Select role</option>
                      {ROLES.map((role) => (
                        <option key={role}>{role}</option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Skill Level</label>
                    <select
                      className="form-select"
                      value={form.skillLevel}
                      onChange={(e) => setForm({ ...form, skillLevel: e.target.value })}
                    >
                      {SKILL_LEVELS.map((level) => (
                        <option key={level}>{level}</option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Email</label>
                    <input
                      className="form-control"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Maximum Weekly Hours</label>
                    <input
                      type="number"
                      className="form-control"
                      min="1"
                      value={form.maxHours}
                      onChange={(e) => setForm({ ...form, maxHours: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
  <label className="form-label">Minimum Weekly Hours</label>
  <input
    type="number"
    className="form-control"
    min="0"
    value={form.minHours}
    onChange={(e) =>
      setForm({ ...form, minHours: e.target.value })
    }
  />
</div>
                </div>

                <div className="mb-2">
                  <h6 className="fw-bold mb-1">Weekly Availability</h6>
                  <p className="small text-muted">
                    Click each day to toggle availability and set start/end times.
                  </p>
                </div>

                <div className="d-flex flex-column gap-2">
                  {form.availability.map((item) => (
                    <div
                      key={item.day}
                      className={`border rounded-4 p-3 ${
                        item.available ? "border-primary bg-primary-subtle" : "bg-light"
                      }`}
                    >
                      <div className="row align-items-center g-3">
                        <div className="col-md-3">
                          <button
                            type="button"
                            className="btn btn-link text-decoration-none fw-semibold p-0"
                            onClick={() =>
                              updateAvailability(item.day, "available", !item.available)
                            }
                          >
                            <span
                              className={`d-inline-block rounded-circle me-2 ${
                                item.available ? "bg-primary" : "bg-secondary-subtle"
                              }`}
                              style={{ width: "14px", height: "14px" }}
                            ></span>
                            {item.day}
                          </button>
                        </div>

                        {item.available ? (
                          <>
                            <div className="col-md-3">
                              <label className="small text-muted">From</label>
                              <input
                                type="time"
                                className="form-control"
                                value={item.startTime}
                                onChange={(e) =>
                                  updateAvailability(item.day, "startTime", e.target.value)
                                }
                              />
                            </div>

                            <div className="col-md-3">
                              <label className="small text-muted">To</label>
                              <input
                                type="time"
                                className="form-control"
                                value={item.endTime}
                                onChange={(e) =>
                                  updateAvailability(item.day, "endTime", e.target.value)
                                }
                              />
                            </div>

                            <div className="col-md-3 text-muted">
                              {calculateHours(item.startTime, item.endTime)}h
                            </div>
                          </>
                        ) : (
                          <div className="col-md-9 text-muted fst-italic">
                            Not available
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card-footer bg-white border-0 d-flex justify-content-end gap-2 p-4">
                <button type="button" className="btn btn-light" onClick={() => setDialogOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingEmployee ? "Update Employee" : "Add Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ background: "rgba(15,23,42,0.65)", zIndex: 4000 }}
        >
          <div className="card border-0 shadow-lg" style={{ maxWidth: "420px", borderRadius: "20px" }}>
            <div className="card-body p-4">
              <h5 className="fw-bold">Delete Employee</h5>
              <p className="text-muted">
                Are you sure you want to remove <strong>{deleteTarget.name}</strong>?
              </p>
              <div className="d-flex justify-content-end gap-2">
                <button className="btn btn-light" onClick={() => setDeleteTarget(null)}>
                  Cancel
                </button>
                <button className="btn btn-danger" onClick={deleteEmployee}>
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Employees;