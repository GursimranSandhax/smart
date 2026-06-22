const express = require("express");
const router = express.Router();

const {
  createBusinessSetup,
  getBusinessSetups
} = require("../controllers/businessSetupController");

router.post("/", createBusinessSetup);
router.get("/", getBusinessSetups);

module.exports = router;