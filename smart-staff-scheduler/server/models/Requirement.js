const mongoose = require("mongoose");

const requirementSchema = new mongoose.Schema(
  {
    day: { type: String, required: true },
    shift: { type: String, required: true },
    role: { type: String, required: true },
    requiredStaff: { type: Number, required: true },
    shiftHours: { type: Number, default: 8 }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Requirement", requirementSchema);