const Employee = require("../models/Employee");
const Requirement = require("../models/Requirement");
const Schedule = require("../models/Schedule");

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const MIN_SHIFT_HOURS = 3;

const normalize = (v = "") =>
  String(v).toLowerCase().replace(/[^a-z0-9]/g, "");

const toMinutes = (time) => {
  if (!time) return 0;
  const [h, m] = String(time).split(":").map(Number);
  return h * 60 + m;
};

const toTime = (minutes) => {
  minutes = minutes % 1440;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};

const makeRange = (start, end) => {
  let s = toMinutes(start);
  let e = toMinutes(end);
  if (e <= s) e += 1440;
  return [s, e];
};

const calcHours = (start, end) => {
  const [s, e] = makeRange(start, end);
  return Number(((e - s) / 60).toFixed(1));
};

const getOverlap = (empStart, empEnd, reqStart, reqEnd) => {
  const [es, ee] = makeRange(empStart, empEnd);
  const [rs, re] = makeRange(reqStart, reqEnd);

  const start = Math.max(es, rs);
  const end = Math.min(ee, re);

  if (end <= start) return null;

  const hours = Number(((end - start) / 60).toFixed(1));

  return {
    startTime: toTime(start),
    endTime: toTime(end),
    hours,
  };
};

const shiftsOverlap = (aStart, aEnd, bStart, bEnd) => {
  const [as, ae] = makeRange(aStart, aEnd);
  const [bs, be] = makeRange(bStart, bEnd);
  return as < be && ae > bs;
};

const roleMatches = (emp, reqRole) => {
  const req = normalize(reqRole);

  const roles = [
    emp.role,
    emp.position,
    ...(emp.skills || []),
    ...(emp.roles || []),
    ...(emp.trainedStations || []),
  ].filter(Boolean);

  return roles.some((role) => {
    const r = normalize(role);

    if (r === req || r.includes(req) || req.includes(r)) return true;
    if (r.includes("crew") && req.includes("crew")) return true;
    if (r.includes("manager") && req.includes("manager")) return true;
    if (r.includes("maintenance") && req.includes("maintenance")) return true;
    if (r.includes("counter") && req.includes("counter")) return true;
    if (r.includes("drive") && req.includes("drive")) return true;
    if (r.includes("mccafe") && req.includes("mccafe")) return true;

    return false;
  });
};

const getAvailabilityForDay = (emp, day) => {
  const availability = Array.isArray(emp.availability) ? emp.availability : [];

  return availability.find((item) => {
    if (typeof item === "object") {
      return item.day === day && item.available !== false;
    }

    return String(item).toLowerCase().startsWith(day.toLowerCase());
  });
};

const getEmployeeShiftForRequirement = (
  emp,
  reqItem,
  assignedHours,
  currentSchedule,
  options = {}
) => {
  const { oneShiftPerDay = true } = options;

  if (!roleMatches(emp, reqItem.role)) return null;

  const dayAvailability = getAvailabilityForDay(emp, reqItem.day);
  if (!dayAvailability || typeof dayAvailability !== "object") return null;

  const overlap = getOverlap(
    dayAvailability.startTime,
    dayAvailability.endTime,
    reqItem.startTime,
    reqItem.endTime
  );

  if (!overlap || overlap.hours < MIN_SHIFT_HOURS) return null;

  const maxHours = Number(emp.maxHours || 0);
  const currentHours = assignedHours[String(emp._id)] || 0;

  if (maxHours && currentHours + overlap.hours > maxHours) return null;

  const alreadySameDay = currentSchedule.some((item) => {
    return String(item.employee) === String(emp._id) && item.day === reqItem.day;
  });

  if (oneShiftPerDay && alreadySameDay) return null;

  const overlappingShift = currentSchedule.some((item) => {
    if (String(item.employee) !== String(emp._id)) return false;
    if (item.day !== reqItem.day) return false;

    return shiftsOverlap(
      item.startTime,
      item.endTime,
      overlap.startTime,
      overlap.endTime
    );
  });

  if (overlappingShift) return null;

  return overlap;
};

exports.generateSchedule = async (req, res) => {
  try {
    await Schedule.deleteMany({});

    const employees = await Employee.find();
    let requirements = await Requirement.find();

    const assignedHours = {};
    const schedule = [];
    const unfilledShifts = [];

    employees.forEach((emp) => {
      assignedHours[String(emp._id)] = 0;
    });

    requirements = requirements.sort((a, b) => {
      const dayA = DAYS.indexOf(a.day);
      const dayB = DAYS.indexOf(b.day);

      if (dayA !== dayB) return dayA - dayB;

      return toMinutes(a.startTime) - toMinutes(b.startTime);
    });

    for (const reqItem of requirements) {
      let candidates = employees
        .map((emp) => {
          const shift = getEmployeeShiftForRequirement(
            emp,
            reqItem,
            assignedHours,
            schedule,
            { oneShiftPerDay: true }
          );

          if (!shift) return null;

          return {
            emp,
            shift,
          };
        })
        .filter(Boolean);

      candidates = candidates.sort((a, b) => {
        const aEmp = a.emp;
        const bEmp = b.emp;

        const aHours = assignedHours[String(aEmp._id)] || 0;
        const bHours = assignedHours[String(bEmp._id)] || 0;

        const aMin = Number(aEmp.minHours || 0);
        const bMin = Number(bEmp.minHours || 0);

        const aGap = Math.max(0, aMin - aHours);
        const bGap = Math.max(0, bMin - bHours);

        if (bGap !== aGap) return bGap - aGap;

        if (b.shift.hours !== a.shift.hours) {
          return b.shift.hours - a.shift.hours;
        }

        return aHours - bHours;
      });

      const requiredStaff = Number(reqItem.requiredStaff || 1);
      const selected = candidates.slice(0, requiredStaff);

      if (selected.length < requiredStaff) {
        unfilledShifts.push({
          requirement: reqItem._id,
          day: reqItem.day,
          station: reqItem.station,
          shift: reqItem.shiftLabel,
          startTime: reqItem.startTime,
          endTime: reqItem.endTime,
          role: reqItem.role,
          required: requiredStaff,
          assigned: selected.length,
          shortage: requiredStaff - selected.length,
        });
      }

      for (const item of selected) {
        const emp = item.emp;
        const shift = item.shift;

        const newSchedule = await Schedule.create({
  employee: emp._id,
  employeeName: emp.name,
  requirement: reqItem._id,
  role: emp.role,
  station: reqItem.station,
  day: reqItem.day,
  shift: reqItem.shiftLabel,
  startTime: shift.startTime,
  endTime: shift.endTime,
  hours: shift.hours,
});

        assignedHours[String(emp._id)] += shift.hours;
        schedule.push(newSchedule);
      }
    }

    res.json({
      message: "Schedule generated successfully",
      totalAssignments: schedule.length,
      unfilledShifts,
      schedule,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getSchedule = async (req, res) => {
  try {
    const schedule = await Schedule.find().populate("employee");
    res.json(schedule);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.manualAssign = async (req, res) => {
  try {
    const { employeeId, requirementId } = req.body;

    const emp = await Employee.findById(employeeId);
    const reqItem = await Requirement.findById(requirementId);

    if (!emp || !reqItem) {
      return res.status(404).json({
        error: "Employee or requirement not found",
      });
    }

    const existingSchedule = await Schedule.find();
    const employees = await Employee.find();

    const assignedHours = {};

    employees.forEach((e) => {
      assignedHours[String(e._id)] = 0;
    });

    existingSchedule.forEach((s) => {
      assignedHours[String(s.employee)] =
        (assignedHours[String(s.employee)] || 0) + Number(s.hours || 0);
    });

    const shift = getEmployeeShiftForRequirement(
      emp,
      reqItem,
      assignedHours,
      existingSchedule,
      { oneShiftPerDay: false }
    );

    if (!shift) {
      return res.status(400).json({
        error:
          "This employee cannot work this shift. Check role, availability, max hours, or overlapping shift.",
      });
    }

    const newSchedule = await Schedule.create({
      employee: emp._id,
      employeeName: emp.name,
      role: emp.role,
      station: reqItem.station,
      day: reqItem.day,
      shift: reqItem.shiftLabel,
      startTime: shift.startTime,
      endTime: shift.endTime,
      hours: shift.hours,
    });

    res.json({
      message: "Employee assigned successfully",
      schedule: newSchedule,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
exports.saveSchedule = async (req, res) => {
  try {
    const { assignments } = req.body;

    if (!Array.isArray(assignments)) {
      return res.status(400).json({ error: "assignments must be an array" });
    }

    await Schedule.deleteMany({});

    const saved = await Schedule.insertMany(
      assignments.map((item) => ({
        employee: item.employee || item.employeeId,
        employeeName: item.employeeName,
        requirement: item.requirement || item.requirementId,
        role: item.role,
        station: item.station,
        day: item.day,
        shift: item.shift,
        startTime: item.startTime,
        endTime: item.endTime,
        hours: item.hours,
        manual: item.manual || false,
      }))
    );

    res.json({
      message: "Schedule saved successfully",
      total: saved.length,
      schedule: saved,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};