const express = require("express");

const router = express.Router();

const {
  createEmployee,
  getEmployees,
  deleteEmployee,
  updateEmployee
} = require("../controllers/employeeController");
router.post("/", createEmployee);

router.get("/", getEmployees);

router.delete("/:id", deleteEmployee);

router.put("/:id", updateEmployee);
module.exports = router;