const mongoose = require('mongoose');

const deviceSchema = new mongoose.Schema({
  company: { type: String, required: true },
  modelName: { type: String, required: true },
  deviceType: { type: String, required: true },
  osSupport: [{ type: String }],
  baseDrainPerMinute: { type: Number, required: true },
  performanceFactor: { type: Number, required: true },
  ageImpactFactor: { type: Number, required: true },
  wifiImpactFactor: { type: Number, default: 0.2 }
});

module.exports = mongoose.model('Device', deviceSchema);
