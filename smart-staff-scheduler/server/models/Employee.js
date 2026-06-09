const mongoose = require("mongoose");

const employeeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },

    role: {
      type: String,
      required: true
    },

    skillLevel: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Beginner"
    },

    maxHours: {
      type: Number,
      required: true
    },

    availability: {
      type: [String],
      default: []
    },

    preferredShifts: {
      type: [String],
      default: []
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Employee", employeeSchema);