import React, { useEffect, useMemo, useState } from "react";
import {
  Wand2,
  Download,
  AlertTriangle,
  CheckCircle2,
  FileDown,
  Loader2,
  Clock,
  CalendarDays,
  LayoutList,
  Trash2,
  Plus,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import api from "../services/api";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const STATION_COLORS = {
  "Manager / Shift Manager": "bg-danger text-white",
  McCafe: "bg-warning text-dark",
  "Service Counter": "bg-primary text-white",
  "Drive Thru": "bg-info text-white",
  "Production / Back Area": "bg-orange text-white",
  "Fries / Hashbrown": "bg-warning text-dark",
  "Support / Maintenance": "bg-secondary text-white"
};

function toMins(time) {
  if (!time) return 0;
  const [h, m] = String(time).split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

function calcHours(start, end) {
  if (!start || !end) return 8;
  const s = toMins(start);
  const e = toMins(end);
  let mins = e - s;
  if (mins < 0) mins += 24 * 60;
  return Number((mins / 60).toFixed(1));
}

function coversShift(empStart, empEnd, shiftStart, shiftEnd) {
  if (!empStart || !empEnd || !shiftStart || !shiftEnd) return true;
  const es = toMins(empStart);
  const ee = toMins(empEnd);
  const ss = toMins(shiftStart);
  const se = toMins(shiftEnd);

  if (se < ss) return es <= ss; // overnight shift support
  return es <= ss && ee >= se;
}

function getThisMonday() {
  const today = new Date();
  const day = today.getDay();
  const diff = today.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(today.setDate(diff)).toISOString().split("T")[0];
}

function addDays(dateString, days) {
  const date = new Date(dateString);
  date.setDate(date.getDate() + days);
  return date.toLocaleDateString();
}

function getId(item) {
  return item?._id || item?.id || item?.employee?._id || item?.employee_id || item?.employee || item?.employeeId || "";
}

function getName(item) {
  return item?.name || item?.employeeName || item?.employee_name || item?.employee?.name || "Unknown";
}

function normaliseEmployee(emp) {
  return {
    ...emp,
    id: emp.id || emp._id,
    name: emp.name || emp.employeeName || emp.employee_name || "Unknown",
    role: emp.role || emp.position || "Any",
    status: emp.status || "active",
    min_weekly_hours: Number(emp.min_weekly_hours ?? emp.minHours ?? emp.min_hours ?? 0),
    max_weekly_hours: Number(emp.max_weekly_hours ?? emp.maxHours ?? emp.max_hours ?? 40),
    availability: emp.availability || emp.availableTimes || []
  };
}

function normaliseRequirement(req) {
  return {
    ...req,
    id: req.id || req._id,
    day: req.day,
    station: req.station,
    role: req.role || req.station || "Any",
    shift_label: req.shift_label || req.shiftLabel || req.shift || `${req.start_time || req.startTime || ""}–${req.end_time || req.endTime || ""}`,
    start_time: req.start_time || req.startTime,
    end_time: req.end_time || req.endTime,
    shift_hours: Number(req.shift_hours ?? req.shiftHours ?? req.hours ?? 0),
    required_count: Number(req.required_count ?? req.requiredCount ?? req.required ?? req.count ?? 1)
  };
}

function normaliseAvailability(avail) {
  if (!avail) return [];
  if (Array.isArray(avail)) {
    return avail.map((a) => ({
      day: a.day,
      start_time: a.start_time || a.startTime || a.start || "00:00",
      end_time: a.end_time || a.endTime || a.end || "23:59"
    }));
  }

  // Supports object style: { Monday: { startTime, endTime } }
  return Object.entries(avail).map(([day, value]) => ({
    day,
    start_time: value?.start_time || value?.startTime || value?.start || "00:00",
    end_time: value?.end_time || value?.endTime || value?.end || "23:59"
  }));
}
function generateOptimisedSchedule(rawEmployees, rawRequirements) {
  const MIN_SHIFT_HOURS = 3;

  const employees = rawEmployees.map(normaliseEmployee).map((emp) => ({
    ...emp,
    availability: normaliseAvailability(emp.availability)
  }));

  const requirements = rawRequirements.map(normaliseRequirement);

  const assignments = [];
  const unfilled = [];
  const employeeHours = {};
  const employeeDays = {};

  employees.forEach((emp) => {
    employeeHours[emp.id] = 0;
    employeeDays[emp.id] = {};
  });

  function getOverlap(empStart, empEnd, reqStart, reqEnd) {
    const es = toMins(empStart);
    const ee = toMins(empEnd);
    const rs = toMins(reqStart);
    const re = toMins(reqEnd);

    const start = Math.max(es, rs);
    const end = Math.min(ee, re);

    if (end <= start) return null;

    const hours = Number(((end - start) / 60).toFixed(1));

    return {
      startTime: minsToTime(start),
      endTime: minsToTime(end),
      hours
    };
  }

  function minsToTime(mins) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }

  const sortedRequirements = [...requirements].sort((a, b) => {
    return (
      DAYS.indexOf(a.day) - DAYS.indexOf(b.day) ||
      toMins(a.start_time) - toMins(b.start_time)
    );
  });

  for (const req of sortedRequirements) {
    const reqRole = req.role || req.station;

    const eligible = employees
      .map((emp) => {
        if (!emp.id) return null;
        if (String(emp.status).toLowerCase() === "inactive") return null;

        const empRole = emp.role || "";

        const rolesMatch =
          !reqRole ||
          reqRole === "Any" ||
          empRole === reqRole ||
          empRole.toLowerCase().includes(String(reqRole).toLowerCase()) ||
          String(reqRole).toLowerCase().includes(empRole.toLowerCase());

        if (!rolesMatch) return null;

        const dayAvailability = emp.availability?.find((a) => a.day === req.day);
        if (!dayAvailability) return null;

        const overlap = getOverlap(
          dayAvailability.start_time,
          dayAvailability.end_time,
          req.start_time,
          req.end_time
        );

        if (!overlap || overlap.hours < MIN_SHIFT_HOURS) return null;

        if ((employeeHours[emp.id] || 0) + overlap.hours > (emp.max_weekly_hours || 40)) {
          return null;
        }

        // Auto algorithm: only one shift per employee per day
        if (employeeDays[emp.id]?.[req.day]) return null;

        return {
          emp,
          overlap
        };
      })
      .filter(Boolean);

    eligible.sort((a, b) => {
      const aHours = employeeHours[a.emp.id] || 0;
      const bHours = employeeHours[b.emp.id] || 0;

      const aGap = Math.max(0, (a.emp.min_weekly_hours || 0) - aHours);
      const bGap = Math.max(0, (b.emp.min_weekly_hours || 0) - bHours);

      if (bGap !== aGap) return bGap - aGap;

      if (b.overlap.hours !== a.overlap.hours) {
        return b.overlap.hours - a.overlap.hours;
      }

      return aHours - bHours;
    });

    let assigned = 0;

    for (let i = 0; i < Math.min(req.required_count, eligible.length); i++) {
      const { emp, overlap } = eligible[i];

      assignments.push({
        employee: emp.id,
        employeeId: emp.id,
        employeeName: emp.name,
        role: emp.role,
        station: req.station,
        day: req.day,
        shift: req.shift_label || `${overlap.startTime}–${overlap.endTime}`,
        startTime: overlap.startTime,
        endTime: overlap.endTime,
        hours: overlap.hours,
        manual: false
      });

      employeeHours[emp.id] = (employeeHours[emp.id] || 0) + overlap.hours;
      employeeDays[emp.id][req.day] = true;
      assigned++;
    }

    if (assigned < req.required_count) {
      unfilled.push({
        day: req.day,
        station: req.station,
        shift: req.shift_label || `${req.start_time}–${req.end_time}`,
        startTime: req.start_time,
        endTime: req.end_time,
        role: reqRole,
        required: req.required_count,
        assigned,
        shortage: req.required_count - assigned,
        hours: calcHours(req.start_time, req.end_time)
      });
    }
  }

  return { assignments, unfilled };
}

function Schedule() {
  const [weekStart, setWeekStart] = useState(getThisMonday());
  const [scheduleName, setScheduleName] = useState("Week Schedule");
  const [employees, setEmployees] = useState([]);
  const [requirements, setRequirements] = useState([]);
  const [generated, setGenerated] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [view, setView] = useState("daily");
  const [selectedDay, setSelectedDay] = useState("Monday");
  const [manualSlot, setManualSlot] = useState(null);
  const [manualEmployee, setManualEmployee] = useState("");

  useEffect(() => {
    loadData();
    const savedData = localStorage.getItem("lastSchedule");
    const savedName = localStorage.getItem("lastScheduleName");
    if (savedData) setGenerated(JSON.parse(savedData));
    if (savedName) setScheduleName(savedName);
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [empRes, reqRes] = await Promise.all([api.get("/employees"), api.get("/requirements")]);
      setEmployees(empRes.data || []);
      setRequirements(reqRes.data || []);
    } catch (error) {
      console.error(error);
      alert("Could not load employees or requirements. Please check your backend.");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = () => {
    setGenerating(true);
    setSaved(false);

    setTimeout(() => {
      const result = generateOptimisedSchedule(employees, requirements);
      setGenerated(result);
      setGenerating(false);
    }, 600);
  };

  const staffWorkingOnDay = (day) => {
    if (!generated) return [];
    return generated.assignments
      .filter((item) => item.day === day)
      .map((item) => String(getId(item)));
  };

  const availableManualEmployees = useMemo(() => {
    if (!manualSlot) return [];
    const workingIds = staffWorkingOnDay(manualSlot.day);

    return employees.filter((emp) => {
      const normalEmp = normaliseEmployee(emp);
      if (workingIds.includes(String(normalEmp.id))) return false;
      if (String(normalEmp.status).toLowerCase() === "inactive") return false;
      return true;
    });
  }, [employees, generated, manualSlot]);

  const openManualAssign = (slot) => {
    setManualSlot(slot);
    setManualEmployee("");
  };

  const handleManualAssign = () => {
    const emp = employees.find((e) => String(e._id || e.id) === String(manualEmployee));
    if (!emp || !manualSlot) return;

    const normalEmp = normaliseEmployee(emp);
    const newAssignment = {
      employee: normalEmp.id,
      employeeId: normalEmp.id,
      employeeName: normalEmp.name,
      role: normalEmp.role,
      station: manualSlot.station,
      day: manualSlot.day,
      shift: manualSlot.shift || `${manualSlot.startTime}–${manualSlot.endTime}`,
      startTime: manualSlot.startTime,
      endTime: manualSlot.endTime,
      hours: manualSlot.hours || calcHours(manualSlot.startTime, manualSlot.endTime),
      manual: true
    };

    setGenerated((prev) => {
      const newUnfilled = [...(prev?.unfilled || [])];
      const index = newUnfilled.findIndex(
        (u) =>
          u.day === manualSlot.day &&
          u.station === manualSlot.station &&
          u.startTime === manualSlot.startTime &&
          u.endTime === manualSlot.endTime
      );

      if (index !== -1) {
        if (Number(newUnfilled[index].shortage) <= 1) {
          newUnfilled.splice(index, 1);
        } else {
          newUnfilled[index] = {
            ...newUnfilled[index],
            assigned: Number(newUnfilled[index].assigned || 0) + 1,
            shortage: Number(newUnfilled[index].shortage || 0) - 1
          };
        }
      }

      return {
        ...prev,
        assignments: [...(prev?.assignments || []), newAssignment],
        unfilled: newUnfilled
      };
    });

    setManualSlot(null);
  };

  const deleteAssignment = (index) => {
    if (!window.confirm("Remove this shift?")) return;
    setGenerated((prev) => ({
      ...prev,
      assignments: prev.assignments.filter((_, i) => i !== index)
    }));
    setSaved(false);
  };

  const saveSchedule = async () => {
    if (!generated) return;

    const payload = {
      name: scheduleName,
      weekStart,
      week_start: weekStart,
      status: "draft",
      assignments: generated.assignments,
      unfilledShifts: generated.unfilled,
      unfilled_shifts: generated.unfilled,
      totalShifts: generated.assignments.length,
      total_shifts: generated.assignments.length,
      totalHours: totalHours,
      total_hours: totalHours
    };

    try {
      // If your backend has this route, it will save to DB.
      await api.post("/schedules", payload);
    } catch (error) {
      // Fallback keeps the app usable even if you have not created /schedules yet.
      console.warn("DB save failed, saved to localStorage instead:", error);
    }

    localStorage.setItem("lastSchedule", JSON.stringify(generated));
    localStorage.setItem("lastScheduleName", scheduleName);
    setSaved(true);
  };

  const clearSchedule = () => {
    if (!window.confirm("Clear generated schedule?")) return;
    setGenerated(null);
    localStorage.removeItem("lastSchedule");
    setSaved(false);
  };

  const exportCSV = () => {
    if (!generated) return;

    const headers = "Employee,Role,Station,Day,Shift,Start,End,Hours,Manual\n";
    const rows = generated.assignments
      .map(
        (a) =>
          `"${a.employeeName}","${a.role}","${a.station}","${a.day}","${a.shift}","${a.startTime}","${a.endTime}",${a.hours},"${a.manual ? "Yes" : "No"}"`
      )
      .join("\n");

    const blob = new Blob([headers + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${scheduleName}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const totalHours = generated?.assignments?.reduce((sum, item) => sum + Number(item.hours || 0), 0) || 0;
  const totalShortage = generated?.unfilled?.reduce((sum, item) => sum + Number(item.shortage || 0), 0) || 0;

  const dailyAssignments = generated?.assignments?.filter((item) => item.day === selectedDay) || [];
  const dailyUnfilled = generated?.unfilled?.filter((item) => item.day === selectedDay) || [];

  const dailyStations = [
    ...new Set([...dailyAssignments.map((a) => a.station), ...dailyUnfilled.map((u) => u.station)])
  ];

  const employeeWeeklyHours = (employeeId) => {
    if (!generated) return 0;
    return generated.assignments
      .filter((item) => String(getId(item)) === String(employeeId))
      .reduce((sum, item) => sum + Number(item.hours || 0), 0);
  };

  return (
    <div>
      <div className="mb-4">
        <h1 className="fw-bold">Schedule Generator</h1>
        <p className="text-muted">Auto-generate optimized daily and weekly rosters based on staffing requirements and employee availability.</p>
      </div>

      <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: "18px" }}>
        <div className="card-body p-4">
          <div className="row g-3 align-items-end">
            <div className="col-md-5">
              <label className="form-label">Schedule Name</label>
              <input className="form-control" value={scheduleName} onChange={(e) => setScheduleName(e.target.value)} />
            </div>

            <div className="col-md-3">
              <label className="form-label">Week Start</label>
              <input type="date" className="form-control" value={weekStart} onChange={(e) => setWeekStart(e.target.value)} />
            </div>

            <div className="col-md-4">
              <button
                className="btn btn-primary w-100"
                onClick={handleGenerate}
                disabled={loading || generating || employees.length === 0 || requirements.length === 0}
              >
                {generating ? (
                  <>
                    <Loader2 size={18} className="me-2" /> Generating...
                  </>
                ) : (
                  <>
                    <Wand2 size={18} className="me-2" /> Generate Schedule
                  </>
                )}
              </button>
            </div>
          </div>

          <p className="small text-muted mt-3 mb-0">
            <CalendarDays size={16} className="me-1" /> Week: {new Date(weekStart).toLocaleDateString()} – {addDays(weekStart, 6)}
          </p>

          {!loading && (employees.length === 0 || requirements.length === 0) && (
            <p className="small text-warning mt-3 mb-0">
              <AlertTriangle size={16} className="me-1" />
              {employees.length === 0 ? "Add employees first. " : ""}
              {requirements.length === 0 ? "Define staffing requirements first." : ""}
            </p>
          )}
        </div>
      </div>

      <AnimatePresence>
        {generated && (
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
            <div className="row g-4 mb-4">
              <div className="col-md-4">
                <div className="card border-0 shadow-sm text-center" style={{ borderRadius: "18px" }}>
                  <div className="card-body">
                    <h2 className="fw-bold">{generated.assignments.length}</h2>
                    <p className="text-muted mb-0">Shifts Assigned</p>
                  </div>
                </div>
              </div>

              <div className="col-md-4">
                <div className="card border-0 shadow-sm text-center" style={{ borderRadius: "18px" }}>
                  <div className="card-body">
                    <h2 className="fw-bold">{totalHours.toFixed(1)}</h2>
                    <p className="text-muted mb-0">Total Hours</p>
                  </div>
                </div>
              </div>

              <div className="col-md-4">
                <div className="card border-0 shadow-sm text-center" style={{ borderRadius: "18px" }}>
                  <div className="card-body">
                    <h2 className={totalShortage > 0 ? "fw-bold text-danger" : "fw-bold text-success"}>{totalShortage}</h2>
                    <p className="text-muted mb-0">Unfilled Positions</p>
                  </div>
                </div>
              </div>
            </div>

            {generated.unfilled.length > 0 && (
              <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: "18px", background: "#fef2f2" }}>
                <div className="card-header bg-transparent border-0 p-4">
                  <h5 className="fw-bold text-danger mb-0">
                    <AlertTriangle size={20} className="me-2" /> Unfilled Shifts
                  </h5>
                </div>

                <div className="card-body p-4 pt-0">
                  <div className="row g-3">
                    {generated.unfilled.map((item, index) => (
                      <div className="col-md-6 col-lg-4" key={index}>
                        <div className="bg-white border rounded-4 p-3">
                          <div className="d-flex gap-2 mb-2 flex-wrap">
                            <span className="badge bg-light text-dark">{item.day}</span>
                            <span className={`badge ${STATION_COLORS[item.station] || "bg-secondary text-white"}`}>{item.station}</span>
                          </div>

                          <p className="small text-muted mb-1">
                            <Clock size={14} className="me-1" /> {item.startTime}–{item.endTime} · {item.role}
                          </p>

                          <p className="small mb-2">
                            Needed: {item.required} · Assigned: {item.assigned} · <strong className="text-danger">Short: {item.shortage}</strong>
                          </p>

                          <button className="btn btn-outline-danger btn-sm" onClick={() => openManualAssign(item)}>
                            <Plus size={14} className="me-1" /> Assign
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="card border-0 shadow-sm" style={{ borderRadius: "18px" }}>
              <div className="card-header bg-white border-0 p-4">
                <div className="d-flex justify-content-between flex-wrap gap-3">
                  <div className="btn-group">
                    <button className={`btn btn-sm ${view === "daily" ? "btn-primary" : "btn-light"}`} onClick={() => setView("daily")}>
                      <LayoutList size={16} className="me-1" /> Daily View
                    </button>

                    <button className={`btn btn-sm ${view === "weekly" ? "btn-primary" : "btn-light"}`} onClick={() => setView("weekly")}>
                      <CalendarDays size={16} className="me-1" /> Weekly View
                    </button>
                  </div>

                  <div className="d-flex gap-2">
                    <button className="btn btn-outline-primary btn-sm" onClick={exportCSV}>
                      <FileDown size={16} className="me-1" /> CSV
                    </button>

                    <button className="btn btn-primary btn-sm" onClick={saveSchedule}>
                      {saved ? (
                        <>
                          <CheckCircle2 size={16} className="me-1" /> Saved
                        </>
                      ) : (
                        <>
                          <Download size={16} className="me-1" /> Save
                        </>
                      )}
                    </button>

                    <button className="btn btn-outline-danger btn-sm" onClick={clearSchedule}>
                      <Trash2 size={16} className="me-1" /> Clear
                    </button>
                  </div>
                </div>
              </div>

              <div className="card-body p-4">
                {view === "daily" ? (
                  <>
                    <div className="d-flex flex-wrap gap-2 mb-4">
                      {DAYS.map((day) => {
                        const assigned = generated.assignments.filter((a) => a.day === day).length;
                        const shortage = generated.unfilled.filter((u) => u.day === day).reduce((sum, u) => sum + Number(u.shortage || 0), 0);

                        return (
                          <button key={day} className={`btn ${selectedDay === day ? "btn-primary" : "btn-light"}`} onClick={() => setSelectedDay(day)}>
                            {day.slice(0, 3)}
                            <br />
                            <small>
                              {assigned} / <span className={shortage > 0 ? "text-danger" : "text-success"}>{shortage}</span>
                            </small>
                          </button>
                        );
                      })}
                    </div>

                    {dailyStations.length === 0 ? (
                      <p className="text-muted">No shifts for this day.</p>
                    ) : (
                      <div className="d-flex flex-column gap-4">
                        {dailyStations.map((station) => {
                          const stationAssignments = dailyAssignments.filter((a) => a.station === station);
                          const stationUnfilled = dailyUnfilled.filter((u) => u.station === station);

                          return (
                            <div className="border rounded-4 overflow-hidden" key={station}>
                              <div className={`p-3 fw-bold ${STATION_COLORS[station] || "bg-secondary text-white"}`}>{station}</div>

                              <div className="p-3">
                                {stationAssignments.map((item) => {
                                  const globalIndex = generated.assignments.indexOf(item);

                                  return (
                                    <div className="d-flex justify-content-between align-items-center border-bottom py-2" key={globalIndex}>
                                      <div>
                                        <strong>{item.employeeName}</strong>{" "}
                                        <span className="text-muted">
                                          {item.startTime}–{item.endTime} ({item.hours}h)
                                        </span>
                                        {item.manual && <span className="badge bg-warning text-dark ms-2">Manual</span>}
                                      </div>

                                      <button className="btn btn-sm btn-light text-danger" onClick={() => deleteAssignment(globalIndex)}>
                                        <Trash2 size={14} />
                                      </button>
                                    </div>
                                  );
                                })}

                                {stationUnfilled.map((item, index) => (
                                  <div className="alert alert-danger py-2 mt-2 mb-0 d-flex justify-content-between align-items-center" key={index}>
                                    <span>
                                      Needs cover · {item.startTime}–{item.endTime} · Short {item.shortage}
                                    </span>

                                    <button className="btn btn-sm btn-outline-danger" onClick={() => openManualAssign(item)}>
                                      Assign
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-bordered align-middle">
                      <thead className="table-light">
                        <tr>
                          <th>Employee</th>
                          <th>Total</th>
                          {DAYS.map((day) => (
                            <th key={day}>{day.slice(0, 3)}</th>
                          ))}
                        </tr>
                      </thead>

                      <tbody>
                        {employees.map((emp) => {
                          const normalEmp = normaliseEmployee(emp);
                          return (
                            <tr key={normalEmp.id}>
                              <td className="fw-semibold">{normalEmp.name}</td>
                              <td>
                                <strong>{employeeWeeklyHours(normalEmp.id)}h</strong>
                                <br />
                                <small className="text-muted">
                                  Min {normalEmp.min_weekly_hours || 0} / Max {normalEmp.max_weekly_hours || 40}
                                </small>
                              </td>

                              {DAYS.map((day) => {
                                const shifts = generated.assignments.filter((item) => String(getId(item)) === String(normalEmp.id) && item.day === day);

                                return (
                                  <td key={day} style={{ minWidth: "150px" }}>
                                    {shifts.length === 0 ? (
                                      <button
                                        className="btn btn-sm btn-outline-secondary w-100"
                                        onClick={() =>
                                          openManualAssign({
                                            day,
                                            station: "Manual Shift",
                                            role: normalEmp.role,
                                            startTime: "09:00",
                                            endTime: "17:00",
                                            shift: "09:00–17:00",
                                            hours: 8
                                          })
                                        }
                                      >
                                        + Assign
                                      </button>
                                    ) : (
                                      shifts.map((shift, index) => (
                                        <div className="bg-light rounded-3 p-2 mb-1 small" key={index}>
                                          <strong>{shift.station}</strong>
                                          <br />
                                          {shift.startTime}–{shift.endTime}
                                          <br />
                                          <span className="text-muted">{shift.hours}h</span>
                                          {shift.manual && <span className="badge bg-warning text-dark ms-1">Manual</span>}
                                        </div>
                                      ))
                                    )}
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {manualSlot && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ background: "rgba(15,23,42,0.65)", zIndex: 5000 }}
        >
          <div className="card border-0 shadow-lg" style={{ maxWidth: "460px", width: "100%", borderRadius: "20px" }}>
            <div className="card-header bg-white border-0 p-4 d-flex justify-content-between align-items-center">
              <h5 className="fw-bold mb-0">Assign Shift Manually</h5>
              <button className="btn btn-light btn-sm" onClick={() => setManualSlot(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="card-body p-4">
              <p className="text-muted">
                {manualSlot.day} · {manualSlot.station} · {manualSlot.startTime}–{manualSlot.endTime}
              </p>

              <label className="form-label">Available Staff Not Working This Day</label>
              <select className="form-select mb-3" value={manualEmployee} onChange={(e) => setManualEmployee(e.target.value)}>
                <option value="">Choose employee</option>
                {availableManualEmployees.map((emp) => {
                  const normalEmp = normaliseEmployee(emp);
                  return (
                    <option key={normalEmp.id} value={normalEmp.id}>
                      {normalEmp.name} — {normalEmp.role}
                    </option>
                  );
                })}
              </select>

              {availableManualEmployees.length === 0 && <p className="text-danger small">No staff available because everyone is already working that day.</p>}

              <button className="btn btn-primary w-100" disabled={!manualEmployee} onClick={handleManualAssign}>
                Assign Employee
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Schedule;
