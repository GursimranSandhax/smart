import React, { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  Pencil,
  ClipboardList,
  Clock,
  X
} from "lucide-react";
import { motion } from "framer-motion";
import api from "../services/api";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const STATIONS = [
  "Manager / Shift Manager",
  "McCafe",
  "Service Counter",
  "Drive Thru",
  "Production / Back Area",
  "Fries / Hashbrown",
  "Support / Maintenance"
];

const STATION_COLORS = {
  "Manager / Shift Manager": "bg-danger-subtle text-danger",
  McCafe: "bg-warning-subtle text-warning",
  "Service Counter": "bg-primary-subtle text-primary",
  "Drive Thru": "bg-info-subtle text-info",
  "Production / Back Area": "bg-warning-subtle text-dark",
  "Fries / Hashbrown": "bg-warning-subtle text-warning",
  "Support / Maintenance": "bg-secondary-subtle text-secondary"
};

const SHIFT_PRESETS = [
  { label: "Opening", start: "04:00", end: "08:00" },
  { label: "Breakfast", start: "06:00", end: "11:00" },
  { label: "Lunch", start: "10:00", end: "15:00" },
  { label: "Afternoon", start: "13:00", end: "18:00" },
  { label: "Evening", start: "17:00", end: "23:00" },
  { label: "Overnight", start: "23:00", end: "06:00" },
  { label: "Custom", start: "", end: "" }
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

const DEFAULT_FORM = {
  day: "Monday",
  station: "Service Counter",
  shiftLabel: "Breakfast",
  startTime: "06:00",
  endTime: "11:00",
  requiredStaff: 2,
  role: "Crew Member",
  shiftHours: 5,
  notes: ""
};

function Requirements() {
  const [requirements, setRequirements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [selectedDay, setSelectedDay] = useState("all");
  const [form, setForm] = useState({ ...DEFAULT_FORM });

  useEffect(() => {
    fetchRequirements();
  }, []);

  const fetchRequirements = async () => {
    try {
      const res = await api.get("/requirements");
      setRequirements(res.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const calcHours = (start, end) => {
    if (!start || !end) return 0;

    const [sh, sm] = start.split(":").map(Number);
    const [eh, em] = end.split(":").map(Number);

    let mins = eh * 60 + em - (sh * 60 + sm);

    if (mins < 0) mins += 24 * 60;

    return Number((mins / 60).toFixed(1));
  };

  const applyPreset = (preset) => {
    if (preset.label === "Custom") {
      setForm({
        ...form,
        shiftLabel: "Custom"
      });
      return;
    }

    setForm({
      ...form,
      shiftLabel: preset.label,
      startTime: preset.start,
      endTime: preset.end,
      shiftHours: calcHours(preset.start, preset.end)
    });
  };

  const handleOpenAdd = () => {
    setEditing(null);
    setForm({ ...DEFAULT_FORM });
    setDialogOpen(true);
  };

  const handleOpenEdit = (req) => {
    setEditing(req);

    setForm({
      day: req.day || "Monday",
      station: req.station || "Service Counter",
      shiftLabel: req.shiftLabel || req.shift_label || "Breakfast",
      startTime: req.startTime || req.start_time || "06:00",
      endTime: req.endTime || req.end_time || "11:00",
      requiredStaff: req.requiredStaff || req.required_count || 1,
      role: req.role || "Crew Member",
      shiftHours: req.shiftHours || req.shift_hours || 8,
      notes: req.notes || ""
    });

    setDialogOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();

    const payload = {
      day: form.day,
      station: form.station,
      shiftLabel: form.shiftLabel,
      startTime: form.startTime,
      endTime: form.endTime,
      requiredStaff: Number(form.requiredStaff),
      role: form.role,
      shiftHours: calcHours(form.startTime, form.endTime) || Number(form.shiftHours),
      notes: form.notes
    };

    if (editing) {
      await api.put(`/requirements/${editing._id}`, payload);
    } else {
      await api.post("/requirements", payload);
    }

    setDialogOpen(false);
    setEditing(null);
    fetchRequirements();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    await api.delete(`/requirements/${deleteTarget._id}`);
    setDeleteTarget(null);
    fetchRequirements();
  };

  const filteredReqs =
    selectedDay === "all"
      ? requirements
      : requirements.filter((req) => req.day === selectedDay);

  const grouped = DAYS.reduce((acc, day) => {
    const dayReqs = filteredReqs.filter((req) => req.day === day);

    if (dayReqs.length > 0) {
      acc[day] = dayReqs;
    }

    return acc;
  }, {});

  return (
    <div>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h1 className="fw-bold mb-1">Staffing Requirements</h1>
          <p className="text-muted mb-0">
            {requirements.length} shift rules defined
          </p>
        </div>

        <button className="btn btn-primary px-4" onClick={handleOpenAdd}>
          <Plus size={18} className="me-2" />
          Add Requirement
        </button>
      </div>

      <div className="d-flex flex-wrap gap-2 mb-4">
        <button
          onClick={() => setSelectedDay("all")}
          className={`btn btn-sm rounded-pill px-3 ${
            selectedDay === "all" ? "btn-primary" : "btn-light"
          }`}
        >
          All Days
        </button>

        {DAYS.map((day) => (
          <button
            key={day}
            onClick={() => setSelectedDay(day)}
            className={`btn btn-sm rounded-pill px-3 ${
              selectedDay === day ? "btn-primary" : "btn-light"
            }`}
          >
            {day.slice(0, 3)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="card border-0 shadow-sm p-5">
          <p className="text-muted mb-0">Loading requirements...</p>
        </div>
      ) : Object.keys(grouped).length === 0 ? (
        <div className="card border-0 shadow-sm" style={{ borderRadius: "18px" }}>
          <div className="card-body text-center py-5">
            <ClipboardList size={52} className="text-muted opacity-50 mb-3" />
            <h5 className="fw-bold">No requirements defined</h5>
            <p className="text-muted">
              Define staffing rules for each station and shift.
            </p>

            <button className="btn btn-primary" onClick={handleOpenAdd}>
              <Plus size={18} className="me-2" />
              Add Requirement
            </button>
          </div>
        </div>
      ) : (
        <div className="d-flex flex-column gap-4">
          {Object.entries(grouped).map(([day, reqs], index) => (
            <motion.div
              key={day}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04 }}
              className="card border-0 shadow-sm"
              style={{ borderRadius: "18px" }}
            >
              <div className="card-header bg-white border-0 p-4">
                <h5 className="fw-bold mb-0">
                  {day}
                  <span className="badge bg-light text-dark ms-2">
                    {reqs.length} rules
                  </span>
                </h5>
              </div>

              <div className="card-body p-4">
                <div className="d-flex flex-column gap-3">
                  {STATIONS.map((station) => {
                    const stationReqs = reqs.filter((req) => req.station === station);

                    if (stationReqs.length === 0) return null;

                    return (
                      <div
                        key={station}
                        className="d-flex flex-wrap align-items-start gap-3 bg-light rounded-4 p-3"
                      >
                        <span
                          className={`badge px-3 py-2 ${
                            STATION_COLORS[station] || "bg-secondary-subtle text-secondary"
                          }`}
                        >
                          {station}
                        </span>

                        <div className="d-flex flex-wrap gap-2 flex-grow-1">
                          {stationReqs.map((req) => (
                            <div
                              key={req._id}
                              className="bg-white border rounded-3 px-3 py-2 d-flex align-items-center gap-2 small"
                            >
                              <Clock size={14} className="text-muted" />

                              <span className="text-muted">
                                {req.startTime || req.start_time}–{req.endTime || req.end_time}
                              </span>

                              <strong>
                                {req.requiredStaff || req.required_count}×
                              </strong>

                              <span className="text-muted">
                                {req.role || req.shiftLabel}
                              </span>

                              {req.notes && (
                                <span className="text-warning">
                                  {req.notes}
                                </span>
                              )}

                              <button
                                className="btn btn-sm btn-link text-muted p-0 ms-2"
                                onClick={() => handleOpenEdit(req)}
                              >
                                <Pencil size={14} />
                              </button>

                              <button
                                className="btn btn-sm btn-link text-danger p-0"
                                onClick={() => setDeleteTarget(req)}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {dialogOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{
            background: "rgba(15,23,42,0.65)",
            zIndex: 3000
          }}
        >
          <div
            className="card border-0 shadow-lg"
            style={{
              width: "100%",
              maxWidth: "620px",
              maxHeight: "90vh",
              overflowY: "auto",
              borderRadius: "22px"
            }}
          >
            <div className="card-header bg-white border-0 d-flex justify-content-between align-items-center p-4">
              <h5 className="fw-bold mb-0">
                {editing ? "Edit Requirement" : "Add Requirement"}
              </h5>

              <button
                className="btn btn-light btn-sm"
                onClick={() => setDialogOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="card-body p-4">
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Day</label>
                    <select
                      className="form-select"
                      value={form.day}
                      onChange={(e) =>
                        setForm({ ...form, day: e.target.value })
                      }
                    >
                      {DAYS.map((day) => (
                        <option key={day}>{day}</option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Station</label>
                    <select
                      className="form-select"
                      value={form.station}
                      onChange={(e) =>
                        setForm({ ...form, station: e.target.value })
                      }
                    >
                      {STATIONS.map((station) => (
                        <option key={station}>{station}</option>
                      ))}
                    </select>
                  </div>

                  <div className="col-12">
                    <label className="form-label">Shift Preset</label>

                    <div className="d-flex flex-wrap gap-2">
                      {SHIFT_PRESETS.filter((preset) => preset.label !== "Custom").map(
                        (preset) => (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => applyPreset(preset)}
                            className={`btn btn-sm ${
                              form.shiftLabel === preset.label
                                ? "btn-primary"
                                : "btn-light"
                            }`}
                          >
                            {preset.label} ({preset.start}–{preset.end})
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Start Time</label>
                    <input
                      type="time"
                      className="form-control"
                      value={form.startTime}
                      onChange={(e) =>
                        setForm({ ...form, startTime: e.target.value })
                      }
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">End Time</label>
                    <input
                      type="time"
                      className="form-control"
                      value={form.endTime}
                      onChange={(e) =>
                        setForm({ ...form, endTime: e.target.value })
                      }
                    />
                  </div>

                  <div className="col-12">
                    <p className="small text-muted mb-0">
                      Duration:{" "}
                      <strong className="text-dark">
                        {calcHours(form.startTime, form.endTime)}h
                      </strong>
                    </p>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Role Required</label>
                    <select
                      className="form-select"
                      value={form.role}
                      onChange={(e) =>
                        setForm({ ...form, role: e.target.value })
                      }
                    >
                      {ROLES.map((role) => (
                        <option key={role}>{role}</option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Staff Count</label>
                    <input
                      type="number"
                      min="1"
                      className="form-control"
                      value={form.requiredStaff}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          requiredStaff: Number(e.target.value)
                        })
                      }
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label">Notes optional</label>
                    <input
                      className="form-control"
                      placeholder="e.g. Must include 1 MGR Shift Manager"
                      value={form.notes}
                      onChange={(e) =>
                        setForm({ ...form, notes: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="card-footer bg-white border-0 d-flex justify-content-end gap-2 p-4">
                <button
                  type="button"
                  className="btn btn-light"
                  onClick={() => setDialogOpen(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!form.station || !form.role}
                >
                  {editing ? "Update" : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{
            background: "rgba(15,23,42,0.65)",
            zIndex: 4000
          }}
        >
          <div
            className="card border-0 shadow-lg"
            style={{
              maxWidth: "420px",
              width: "100%",
              borderRadius: "20px"
            }}
          >
            <div className="card-body p-4">
              <h5 className="fw-bold">Delete Requirement</h5>

              <p className="text-muted">
                Remove this staffing requirement?
              </p>

              <div className="d-flex justify-content-end gap-2">
                <button
                  className="btn btn-light"
                  onClick={() => setDeleteTarget(null)}
                >
                  Cancel
                </button>

                <button className="btn btn-danger" onClick={handleDelete}>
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

export default Requirements;