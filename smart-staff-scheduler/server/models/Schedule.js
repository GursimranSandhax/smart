const mongoose = require("mongoose");

const scheduleSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee"
    },

    employeeName: String,
    role: String,
    day: String,
    shift: String,
    hours: Number
  },
  { timestamps: true }
);

module.exports = mongoose.model("Schedule", scheduleSchema);