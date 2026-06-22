const express = require("express");
const router = express.Router();

const {
  generateSchedule,
  getSchedule,
   manualAssign,
  saveSchedule,
} = require("../controllers/scheduleController");

router.post("/generate", generateSchedule);
router.get("/", getSchedule);
router.post("/manual-assign", manualAssign);
router.post("/save", saveSchedule);

module.exports = router;