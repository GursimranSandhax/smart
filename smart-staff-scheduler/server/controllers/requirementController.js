const Requirement = require("../models/Requirement");

exports.createRequirement = async (req, res) => {
  try {
    const requirement = await Requirement.create(req.body);
    res.status(201).json(requirement);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getRequirements = async (req, res) => {
  try {
    const requirements = await Requirement.find().sort({
      day: 1,
      startTime: 1
    });

    res.json(requirements);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateRequirement = async (req, res) => {
  try {
    const requirement = await Requirement.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json(requirement);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteRequirement = async (req, res) => {
  try {
    await Requirement.findByIdAndDelete(req.params.id);
    res.json({ message: "Requirement deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};