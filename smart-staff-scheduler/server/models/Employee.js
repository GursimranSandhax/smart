const mongoose = require("mongoose");

const availabilitySchema = new mongoose.Schema(
  {
    day: String,
    available: { type: Boolean, default: true },
    startTime: String,
    endTime: String
  },
  { _id: false }
);

const employeeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    role: { type: String, required: true },
    skillLevel: { type: String, default: "beginner" },
    maxHours: { type: Number, required: true },
    minHours: {
  type: Number,
  required: true
},
    availability: { type: [availabilitySchema], default: [] },
    email: { type: String, default: "" },
    phone: { type: String, default: "" },
    status: { type: String, default: "active" },
    preferredShifts: { type: [String], default: [] }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Employee", employeeSchema);