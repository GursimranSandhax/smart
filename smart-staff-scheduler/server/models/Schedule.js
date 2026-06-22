const mongoose = require("mongoose");

const scheduleSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee"
    },
     requirement: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Requirement",
    },

    employeeName: String,
    role: String,
    station: String,
    day: String,
    shift: String,
    startTime: String,
    endTime: String,
    hours: Number
  },
  { timestamps: true }
);

module.exports = mongoose.model("Schedule", scheduleSchema);