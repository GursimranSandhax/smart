const express = require("express");
const router = express.Router();

const {
  createRequirement,
  getRequirements,
  deleteRequirement
} = require("../controllers/requirementController");

router.post("/", createRequirement);
router.get("/", getRequirements);
router.delete("/:id", deleteRequirement);

module.exports = router;