const BusinessSetup = require("../models/BusinessSetup");

exports.createBusinessSetup = async (req, res) => {
  try {
    const setup = await BusinessSetup.create(req.body);
    res.status(201).json(setup);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getBusinessSetups = async (req, res) => {
  try {
    const setups = await BusinessSetup.find().sort({ createdAt: -1 });
    res.json(setups);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};