const express = require('express');
const Device = require('../models/Device');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const devices = await Device.find().sort({ company: 1, modelName: 1 });
    res.json(devices);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch devices' });
  }
});

module.exports = router;
