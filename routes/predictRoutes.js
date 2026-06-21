const express = require('express');
const mongoose = require('mongoose');
const Device = require('../models/Device');
const { predict } = require('../utils/calculator');

const router = express.Router();

const predictionSchema = new mongoose.Schema({
  deviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Device' },
  deviceName: String,
  OS: String,
  osVersion: String,
  deviceAge: Number,
  currentBatteryPercentage: Number,
  wifi: Boolean,
  selectedApps: [String],
  durationMinutes: Number,
  totalDrain: Number,
  remainingBattery: Number,
  perMinuteData: [{ minute: Number, battery: Number }],
  createdAt: { type: Date, default: Date.now }
});

const Prediction = mongoose.models.Prediction || mongoose.model('Prediction', predictionSchema);

router.post('/predict', async (req, res) => {
  try {
    const {
      deviceId,
      OS,
      osVersion,
      deviceAge,
      currentBatteryPercentage,
      wifi,
      selectedApps,
      durationMinutes
    } = req.body;

    if (!deviceId || !OS || !osVersion || deviceAge == null || currentBatteryPercentage == null || !durationMinutes) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const device = await Device.findById(deviceId);
    if (!device) {
      return res.status(404).json({ error: 'Device not found' });
    }

    const result = predict(device, {
      OS,
      osVersion,
      deviceAge: Number(deviceAge),
      currentBatteryPercentage: Number(currentBatteryPercentage),
      wifi: Boolean(wifi),
      selectedApps: selectedApps || [],
      durationMinutes: Number(durationMinutes)
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Prediction failed' });
  }
});

router.post('/save', async (req, res) => {
  try {
    const {
      deviceId,
      OS,
      osVersion,
      deviceAge,
      currentBatteryPercentage,
      wifi,
      selectedApps,
      durationMinutes,
      totalDrain,
      remainingBattery,
      perMinuteData
    } = req.body;

    const device = await Device.findById(deviceId);
    const deviceName = device ? `${device.company} ${device.modelName}` : 'Unknown';

    const saved = await Prediction.create({
      deviceId,
      deviceName,
      OS,
      osVersion,
      deviceAge,
      currentBatteryPercentage,
      wifi,
      selectedApps,
      durationMinutes,
      totalDrain,
      remainingBattery,
      perMinuteData
    });

    res.json({ message: 'Prediction saved', id: saved._id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save prediction' });
  }
});

module.exports = router;
