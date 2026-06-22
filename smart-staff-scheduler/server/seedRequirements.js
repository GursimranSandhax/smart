const mongoose = require("mongoose");
require("dotenv").config();

const Requirement = require("./models/Requirement");

const requirements = [
   // Monday
  { day: "Monday", station: "Manager / Shift Manager", shiftLabel: "Opening", startTime: "04:00", endTime: "13:00", requiredStaff: 1, role: "Shift Manager", shiftHours: 9, notes: "Must be MGR Shift Manager" },
  { day: "Monday", station: "Manager / Shift Manager", shiftLabel: "Afternoon", startTime: "13:00", endTime: "23:00", requiredStaff: 1, role: "Shift Manager", shiftHours: 10, notes: "" },
  { day: "Monday", station: "Support / Maintenance", shiftLabel: "Opening", startTime: "04:00", endTime: "08:00", requiredStaff: 1, role: "Maintenance", shiftHours: 4, notes: "" },
  { day: "Monday", station: "McCafe", shiftLabel: "Breakfast", startTime: "05:30", endTime: "13:00", requiredStaff: 1, role: "McCafe Barista", shiftHours: 7.5, notes: "" },
  { day: "Monday", station: "Production / Back Area", shiftLabel: "Breakfast", startTime: "06:00", endTime: "14:00", requiredStaff: 3, role: "Production Crew", shiftHours: 8, notes: "" },
  { day: "Monday", station: "Production / Back Area", shiftLabel: "Lunch", startTime: "10:00", endTime: "18:00", requiredStaff: 3, role: "Production Crew", shiftHours: 8, notes: "" },
  { day: "Monday", station: "Service Counter", shiftLabel: "Breakfast", startTime: "06:00", endTime: "14:00", requiredStaff: 2, role: "Service Counter", shiftHours: 8, notes: "" },
  { day: "Monday", station: "Drive Thru", shiftLabel: "Afternoon", startTime: "13:00", endTime: "22:00", requiredStaff: 2, role: "Drive Thru Crew", shiftHours: 9, notes: "" },

  // Tuesday
  { day: "Tuesday", station: "Manager / Shift Manager", shiftLabel: "Opening", startTime: "04:00", endTime: "13:00", requiredStaff: 1, role: "Shift Manager", shiftHours: 9, notes: "Must be MGR Shift Manager" },
  { day: "Tuesday", station: "Manager / Shift Manager", shiftLabel: "Afternoon", startTime: "13:00", endTime: "23:00", requiredStaff: 1, role: "Shift Manager", shiftHours: 10, notes: "" },
  { day: "Tuesday", station: "Support / Maintenance", shiftLabel: "Opening", startTime: "04:00", endTime: "08:00", requiredStaff: 2, role: "Maintenance", shiftHours: 4, notes: "" },
  { day: "Tuesday", station: "McCafe", shiftLabel: "Breakfast", startTime: "05:30", endTime: "13:00", requiredStaff: 1, role: "McCafe Barista", shiftHours: 7.5, notes: "" },
  { day: "Tuesday", station: "Production / Back Area", shiftLabel: "Breakfast", startTime: "06:00", endTime: "14:00", requiredStaff: 3, role: "Production Crew", shiftHours: 8, notes: "" },
  { day: "Tuesday", station: "Production / Back Area", shiftLabel: "Lunch", startTime: "10:00", endTime: "18:00", requiredStaff: 2, role: "Production Crew", shiftHours: 8, notes: "" },
  { day: "Tuesday", station: "Service Counter", shiftLabel: "Breakfast", startTime: "06:00", endTime: "14:00", requiredStaff: 2, role: "Service Counter", shiftHours: 8, notes: "" },
  { day: "Tuesday", station: "Drive Thru", shiftLabel: "Afternoon", startTime: "13:00", endTime: "22:00", requiredStaff: 1, role: "Drive Thru Crew", shiftHours: 9, notes: "" },

  // Wednesday
  { day: "Wednesday", station: "Manager / Shift Manager", shiftLabel: "Opening", startTime: "04:00", endTime: "13:00", requiredStaff: 1, role: "Shift Manager", shiftHours: 9, notes: "" },
  { day: "Wednesday", station: "Manager / Shift Manager", shiftLabel: "Afternoon", startTime: "13:00", endTime: "23:00", requiredStaff: 1, role: "Shift Manager", shiftHours: 10, notes: "" },
  { day: "Wednesday", station: "Support / Maintenance", shiftLabel: "Opening", startTime: "04:00", endTime: "08:00", requiredStaff: 2, role: "Maintenance", shiftHours: 4, notes: "" },
  { day: "Wednesday", station: "McCafe", shiftLabel: "Breakfast", startTime: "05:30", endTime: "13:00", requiredStaff: 2, role: "McCafe Barista", shiftHours: 7.5, notes: "" },
  { day: "Wednesday", station: "Production / Back Area", shiftLabel: "Breakfast", startTime: "06:00", endTime: "14:00", requiredStaff: 3, role: "Production Crew", shiftHours: 8, notes: "" },
  { day: "Wednesday", station: "Production / Back Area", shiftLabel: "Lunch", startTime: "10:00", endTime: "18:00", requiredStaff: 3, role: "Production Crew", shiftHours: 8, notes: "" },
  { day: "Wednesday", station: "Service Counter", shiftLabel: "Breakfast", startTime: "06:00", endTime: "14:00", requiredStaff: 2, role: "Service Counter", shiftHours: 8, notes: "" },
  { day: "Wednesday", station: "Drive Thru", shiftLabel: "Afternoon", startTime: "13:00", endTime: "22:00", requiredStaff: 1, role: "Drive Thru Crew", shiftHours: 9, notes: "" },

  // Thursday
  { day: "Thursday", station: "Manager / Shift Manager", shiftLabel: "Opening", startTime: "04:00", endTime: "13:00", requiredStaff: 1, role: "Shift Manager", shiftHours: 9, notes: "" },
  { day: "Thursday", station: "Manager / Shift Manager", shiftLabel: "Afternoon", startTime: "13:00", endTime: "23:00", requiredStaff: 1, role: "Shift Manager", shiftHours: 10, notes: "" },
  { day: "Thursday", station: "Support / Maintenance", shiftLabel: "Opening", startTime: "04:00", endTime: "08:00", requiredStaff: 2, role: "Maintenance", shiftHours: 4, notes: "" },
  { day: "Thursday", station: "McCafe", shiftLabel: "Breakfast", startTime: "05:30", endTime: "13:00", requiredStaff: 1, role: "McCafe Barista", shiftHours: 7.5, notes: "" },
  { day: "Thursday", station: "Production / Back Area", shiftLabel: "Breakfast", startTime: "06:00", endTime: "14:00", requiredStaff: 3, role: "Production Crew", shiftHours: 8, notes: "" },
  { day: "Thursday", station: "Production / Back Area", shiftLabel: "Lunch", startTime: "10:00", endTime: "18:00", requiredStaff: 2, role: "Production Crew", shiftHours: 8, notes: "" },
  { day: "Thursday", station: "Service Counter", shiftLabel: "Breakfast", startTime: "06:00", endTime: "14:00", requiredStaff: 2, role: "Service Counter", shiftHours: 8, notes: "" },
  { day: "Thursday", station: "Drive Thru", shiftLabel: "Afternoon", startTime: "13:00", endTime: "22:00", requiredStaff: 2, role: "Drive Thru Crew", shiftHours: 9, notes: "" },

  // Friday
  { day: "Friday", station: "Manager / Shift Manager", shiftLabel: "Opening", startTime: "04:00", endTime: "13:00", requiredStaff: 1, role: "Shift Manager", shiftHours: 9, notes: "" },
  { day: "Friday", station: "Manager / Shift Manager", shiftLabel: "Afternoon", startTime: "13:00", endTime: "23:00", requiredStaff: 1, role: "Shift Manager", shiftHours: 10, notes: "" },
  { day: "Friday", station: "Support / Maintenance", shiftLabel: "Opening", startTime: "04:00", endTime: "08:00", requiredStaff: 2, role: "Maintenance", shiftHours: 4, notes: "" },
  { day: "Friday", station: "McCafe", shiftLabel: "Breakfast", startTime: "05:30", endTime: "13:00", requiredStaff: 2, role: "McCafe Barista", shiftHours: 7.5, notes: "" },
  { day: "Friday", station: "Production / Back Area", shiftLabel: "Breakfast", startTime: "06:00", endTime: "14:00", requiredStaff: 3, role: "Production Crew", shiftHours: 8, notes: "" },
  { day: "Friday", station: "Production / Back Area", shiftLabel: "Lunch", startTime: "10:00", endTime: "18:00", requiredStaff: 3, role: "Production Crew", shiftHours: 8, notes: "" },
  { day: "Friday", station: "Service Counter", shiftLabel: "Breakfast", startTime: "06:00", endTime: "14:00", requiredStaff: 2, role: "Service Counter", shiftHours: 8, notes: "" },
  { day: "Friday", station: "Drive Thru", shiftLabel: "Afternoon", startTime: "13:00", endTime: "22:00", requiredStaff: 2, role: "Drive Thru Crew", shiftHours: 9, notes: "" },

  // Saturday
  { day: "Saturday", station: "Manager / Shift Manager", shiftLabel: "Opening", startTime: "04:00", endTime: "13:00", requiredStaff: 1, role: "Shift Manager", shiftHours: 9, notes: "" },
  { day: "Saturday", station: "Manager / Shift Manager", shiftLabel: "Afternoon", startTime: "13:00", endTime: "23:00", requiredStaff: 1, role: "Shift Manager", shiftHours: 10, notes: "" },
  { day: "Saturday", station: "Support / Maintenance", shiftLabel: "Opening", startTime: "04:00", endTime: "08:00", requiredStaff: 1, role: "Maintenance", shiftHours: 4, notes: "" },
  { day: "Saturday", station: "McCafe", shiftLabel: "Breakfast", startTime: "05:30", endTime: "13:00", requiredStaff: 1, role: "McCafe Barista", shiftHours: 7.5, notes: "" },
  { day: "Saturday", station: "Production / Back Area", shiftLabel: "Breakfast", startTime: "06:00", endTime: "14:00", requiredStaff: 3, role: "Production Crew", shiftHours: 8, notes: "" },
  { day: "Saturday", station: "Production / Back Area", shiftLabel: "Lunch", startTime: "10:00", endTime: "18:00", requiredStaff: 3, role: "Production Crew", shiftHours: 8, notes: "" },
  { day: "Saturday", station: "Service Counter", shiftLabel: "Breakfast", startTime: "06:00", endTime: "14:00", requiredStaff: 2, role: "Service Counter", shiftHours: 8, notes: "" },
  { day: "Saturday", station: "Drive Thru", shiftLabel: "Afternoon", startTime: "13:00", endTime: "22:00", requiredStaff: 2, role: "Drive Thru Crew", shiftHours: 9, notes: "" },

  // Sunday
  { day: "Sunday", station: "Manager / Shift Manager", shiftLabel: "Opening", startTime: "04:00", endTime: "13:00", requiredStaff: 1, role: "Shift Manager", shiftHours: 9, notes: "" },
  { day: "Sunday", station: "Manager / Shift Manager", shiftLabel: "Afternoon", startTime: "13:00", endTime: "23:00", requiredStaff: 1, role: "Shift Manager", shiftHours: 10, notes: "" },
  { day: "Sunday", station: "Support / Maintenance", shiftLabel: "Opening", startTime: "04:00", endTime: "08:00", requiredStaff: 1, role: "Maintenance", shiftHours: 4, notes: "" },
  { day: "Sunday", station: "McCafe", shiftLabel: "Breakfast", startTime: "05:30", endTime: "13:00", requiredStaff: 1, role: "McCafe Barista", shiftHours: 7.5, notes: "" },
  { day: "Sunday", station: "Production / Back Area", shiftLabel: "Breakfast", startTime: "06:00", endTime: "14:00", requiredStaff: 2, role: "Production Crew", shiftHours: 8, notes: "" },
  { day: "Sunday", station: "Production / Back Area", shiftLabel: "Lunch", startTime: "10:00", endTime: "18:00", requiredStaff: 2, role: "Production Crew", shiftHours: 8, notes: "" },
  { day: "Sunday", station: "Service Counter", shiftLabel: "Breakfast", startTime: "06:00", endTime: "14:00", requiredStaff: 2, role: "Service Counter", shiftHours: 8, notes: "" },
  { day: "Sunday", station: "Drive Thru", shiftLabel: "Afternoon", startTime: "13:00", endTime: "22:00", requiredStaff: 2, role: "Drive Thru Crew", shiftHours: 9, notes: "" }
];


async function seedRequirements() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected");

    await Requirement.deleteMany({});
    console.log("Old requirements deleted");

    await Requirement.insertMany(requirements);
    console.log("New requirements inserted:", requirements.length);

    process.exit();
  } catch (error) {
    console.log("Seed error:", error.message);
    process.exit(1);
  }
}

seedRequirements();