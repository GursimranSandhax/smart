const Employee = require("../models/Employee");
const Requirement = require("../models/Requirement");
const Schedule = require("../models/Schedule");

exports.generateSchedule = async (req, res) => {
  try {
    await Schedule.deleteMany();

    const employees = await Employee.find();
    const requirements = await Requirement.find();

    const assignedHours = {};
    const schedule = [];
    const unfilledShifts = [];

    employees.forEach((emp) => {
      assignedHours[emp._id] = 0;
    });

    for (const reqItem of requirements) {
      const shiftName = `${reqItem.day} ${reqItem.shift}`;

      let candidates = employees.filter((emp) => {
        const isAvailable = emp.availability.includes(shiftName);
        const roleMatch = emp.role === reqItem.role;
        const hasHours =
          assignedHours[emp._id] + reqItem.shiftHours <= emp.maxHours;

        return isAvailable && roleMatch && hasHours;
      });

      candidates = candidates.sort((a, b) => {
        const aPref = a.preferredShifts.includes(shiftName) ? 1 : 0;
        const bPref = b.preferredShifts.includes(shiftName) ? 1 : 0;

        const skillScore = {
          Beginner: 1,
          Intermediate: 2,
          Advanced: 3
        };

        if (bPref !== aPref) return bPref - aPref;

        if (skillScore[b.skillLevel] !== skillScore[a.skillLevel]) {
          return skillScore[b.skillLevel] - skillScore[a.skillLevel];
        }

        return assignedHours[a._id] - assignedHours[b._id];
      });

      const selected = candidates.slice(0, reqItem.requiredStaff);

      if (selected.length < reqItem.requiredStaff) {
        unfilledShifts.push({
          day: reqItem.day,
          shift: reqItem.shift,
          role: reqItem.role,
          required: reqItem.requiredStaff,
          assigned: selected.length
        });
      }

      for (const emp of selected) {
        const newSchedule = await Schedule.create({
          employee: emp._id,
          employeeName: emp.name,
          role: emp.role,
          day: reqItem.day,
          shift: reqItem.shift,
          hours: reqItem.shiftHours
        });

        assignedHours[emp._id] += reqItem.shiftHours;
        schedule.push(newSchedule);
      }
    }

    res.json({
      message: "Schedule generated successfully",
      totalAssignments: schedule.length,
      unfilledShifts,
      schedule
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