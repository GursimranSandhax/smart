const express = require("express");
const router = express.Router();

const {
  createRequirement,
  getRequirements,
  updateRequirement,
  deleteRequirement
} = require("../controllers/requirementController");

router.post("/", createRequirement);
router.get("/", getRequirements);
router.put("/:id", updateRequirement);
router.delete("/:id", deleteRequirement);

module.exports = router;