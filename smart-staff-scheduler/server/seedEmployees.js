const mongoose = require("mongoose");
require("dotenv").config();

const Employee = require("./models/Employee");

const a = (day, startTime, endTime) => ({
  day,
  available: true,
  startTime,
  endTime
});

const employees = [
  {
    name: "Jordan Smith",
    role: "Shift Manager",
    skillLevel: "advanced",
    minHours: 25,
    maxHours: 45,
    email: "jordan.smith@mcds.com",
    status: "active",
    availability: [
      a("Monday", "04:00", "14:00"),
      a("Tuesday", "04:00", "14:00"),
      a("Wednesday", "04:00", "14:00"),
      a("Thursday", "04:00", "14:00"),
      a("Friday", "04:00", "14:00")
    ]
  },
  {
    name: "Casey Taylor",
    role: "Shift Manager",
    skillLevel: "advanced",
    minHours: 25,
    maxHours: 45,
    email: "casey.taylor@mcds.com",
    status: "active",
    availability: [
      a("Monday", "14:00", "23:00"),
      a("Tuesday", "14:00", "23:00"),
      a("Wednesday", "14:00", "23:00"),
      a("Thursday", "14:00", "23:00"),
      a("Friday", "14:00", "23:00")
    ]
  },
  {
    name: "Riley Brown",
    role: "Shift Manager",
    skillLevel: "advanced",
    minHours: 20,
    maxHours: 40,
    email: "riley.brown@mcds.com",
    status: "active",
    availability: [
      a("Thursday", "23:00", "06:00"),
      a("Friday", "23:00", "06:00"),
      a("Saturday", "04:00", "14:00"),
      a("Sunday", "04:00", "14:00")
    ]
  },
  {
    name: "Morgan Lee",
    role: "Shift Manager",
    skillLevel: "advanced",
    minHours: 20,
    maxHours: 40,
    email: "morgan.lee@mcds.com",
    status: "active",
    availability: [
      a("Saturday", "14:00", "23:00"),
      a("Sunday", "14:00", "23:00"),
      a("Monday", "06:00", "14:00"),
      a("Tuesday", "06:00", "14:00"),
      a("Wednesday", "06:00", "14:00")
    ]
  },
  {
    name: "Aisha Patel",
    role: "McCafe Barista",
    skillLevel: "advanced",
    minHours: 15,
    maxHours: 38,
    email: "aisha.patel@mcds.com",
    status: "active",
    availability: [
      a("Monday", "05:30", "14:00"),
      a("Tuesday", "05:30", "14:00"),
      a("Wednesday", "05:30", "14:00"),
      a("Thursday", "05:30", "14:00"),
      a("Friday", "05:30", "14:00")
    ]
  },
  {
    name: "Liam Nguyen",
    role: "McCafe Barista",
    skillLevel: "intermediate",
    minHours: 15,
    maxHours: 30,
    email: "liam.nguyen@mcds.com",
    status: "active",
    availability: [
      a("Saturday", "05:30", "14:00"),
      a("Sunday", "05:30", "14:00"),
      a("Wednesday", "05:30", "14:00"),
      a("Thursday", "05:30", "14:00")
    ]
  },
  {
    name: "Sofia Garcia",
    role: "Production Crew",
    skillLevel: "advanced",
    minHours: 15,
    maxHours: 40,
    email: "sofia.garcia@mcds.com",
    status: "active",
    availability: [
      a("Monday", "06:00", "15:00"),
      a("Tuesday", "06:00", "15:00"),
      a("Wednesday", "06:00", "15:00"),
      a("Thursday", "06:00", "15:00"),
      a("Friday", "06:00", "15:00")
    ]
  },
  {
    name: "Ethan Clark",
    role: "Production Crew",
    skillLevel: "intermediate",
    minHours: 15,
    maxHours: 40,
    email: "ethan.clark@mcds.com",
    status: "active",
    availability: [
      a("Monday", "10:00", "19:00"),
      a("Tuesday", "10:00", "19:00"),
      a("Wednesday", "10:00", "19:00"),
      a("Thursday", "10:00", "19:00"),
      a("Friday", "10:00", "19:00")
    ]
  },
  {
    name: "Priya Sharma",
    role: "Production Crew",
    skillLevel: "intermediate",
    minHours: 15,
    maxHours: 38,
    email: "priya.sharma@mcds.com",
    status: "active",
    availability: [
      a("Monday", "14:00", "23:00"),
      a("Tuesday", "14:00", "23:00"),
      a("Wednesday", "14:00", "23:00"),
      a("Friday", "14:00", "23:00"),
      a("Saturday", "10:00", "19:00")
    ]
  },
  {
    name: "Daniel Kim",
    role: "Production Crew",
    skillLevel: "beginner",
    minHours: 5,
    maxHours: 25,
    email: "daniel.kim@mcds.com",
    status: "active",
    availability: [
      a("Saturday", "06:00", "15:00"),
      a("Sunday", "06:00", "15:00"),
      a("Friday", "14:00", "23:00")
    ]
  },
  {
    name: "Emma Wilson",
    role: "Production Crew",
    skillLevel: "beginner",
    minHours: 5,
    maxHours: 20,
    email: "emma.wilson@mcds.com",
    status: "active",
    availability: [
      a("Thursday", "14:00", "23:00"),
      a("Friday", "06:00", "15:00"),
      a("Saturday", "14:00", "23:00"),
      a("Sunday", "14:00", "23:00")
    ]
  },
  {
    name: "Noah Martinez",
    role: "Service Counter",
    skillLevel: "intermediate",
    minHours: 15,
    maxHours: 35,
    email: "noah.martinez@mcds.com",
    status: "active",
    availability: [
      a("Monday", "06:00", "14:00"),
      a("Tuesday", "06:00", "14:00"),
      a("Wednesday", "06:00", "14:00"),
      a("Thursday", "06:00", "14:00"),
      a("Friday", "06:00", "14:00")
    ]
  },
  {
    name: "Olivia Johnson",
    role: "Service Counter",
    skillLevel: "intermediate",
    minHours: 15,
    maxHours: 35,
    email: "olivia.johnson@mcds.com",
    status: "active",
    availability: [
      a("Monday", "11:00", "20:00"),
      a("Wednesday", "11:00", "20:00"),
      a("Thursday", "11:00", "20:00"),
      a("Friday", "11:00", "20:00"),
      a("Saturday", "11:00", "20:00")
    ]
  },
  {
    name: "Lucas White",
    role: "Service Counter",
    skillLevel: "beginner",
    minHours: 10,
    maxHours: 24,
    email: "lucas.white@mcds.com",
    status: "active",
    availability: [
      a("Saturday", "06:00", "15:00"),
      a("Sunday", "06:00", "15:00"),
      a("Tuesday", "14:00", "20:00"),
      a("Wednesday", "14:00", "20:00")
    ]
  },
  {
    name: "Zoe Anderson",
    role: "Drive Thru Crew",
    skillLevel: "advanced",
    minHours: 10,
    maxHours: 38,
    email: "zoe.anderson@mcds.com",
    status: "active",
    availability: [
      a("Monday", "13:00", "22:00"),
      a("Tuesday", "13:00", "22:00"),
      a("Wednesday", "13:00", "22:00"),
      a("Thursday", "13:00", "22:00"),
      a("Friday", "13:00", "22:00")
    ]
  },
  {
    name: "James Robinson",
    role: "Drive Thru Crew",
    skillLevel: "intermediate",
    minHours: 15,
    maxHours: 30,
    email: "james.robinson@mcds.com",
    status: "active",
    availability: [
      a("Friday", "16:00", "23:00"),
      a("Saturday", "13:00", "23:00"),
      a("Sunday", "13:00", "23:00")
    ]
  },
  {
    name: "Mia Thompson",
    role: "Crew Member",
    skillLevel: "intermediate",
    minHours: 20,
    maxHours: 40,
    email: "mia.thompson@mcds.com",
    status: "active",
    availability: [
      a("Monday", "04:00", "13:00"),
      a("Tuesday", "04:00", "13:00"),
      a("Wednesday", "04:00", "13:00"),
      a("Thursday", "04:00", "13:00"),
      a("Friday", "04:00", "13:00")
    ]
  },
  {
    name: "Oscar Davis",
    role: "Maintenance",
    skillLevel: "intermediate",
    minHours: 15,
    maxHours: 35,
    email: "oscar.davis@mcds.com",
    status: "active",
    availability: [
      a("Monday", "04:00", "10:00"),
      a("Tuesday", "04:00", "10:00"),
      a("Wednesday", "04:00", "10:00"),
      a("Thursday", "04:00", "10:00"),
      a("Friday", "04:00", "10:00"),
      a("Saturday", "04:00", "10:00")
    ]
  }
];

async function seedEmployees() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected");

    await Employee.deleteMany({});
    console.log("Old employees deleted");

    await Employee.insertMany(employees);
    console.log("New employees inserted:", employees.length);

    process.exit();
  } catch (error) {
    console.log("Seed error:", error.message);
    process.exit(1);
  }
}

seedEmployees();