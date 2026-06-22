const mongoose = require("mongoose");

const requirementSchema = new mongoose.Schema(
  {
    day: { type: String, required: true },
    station: { type: String, required: true },
    shiftLabel: { type: String, default: "Custom" },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    role: { type: String, required: true },
    requiredStaff: { type: Number, required: true },
    shiftHours: { type: Number, default: 8 },
    notes: { type: String, default: "" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Requirement", requirementSchema);