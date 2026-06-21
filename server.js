const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const Device = require('./models/Device');
const deviceRoutes = require('./routes/deviceRoutes');
const predictRoutes = require('./routes/predictRoutes');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/battery-drain';

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/devices', deviceRoutes);
app.use('/', predictRoutes);

const seedDevices = [
  {
    company: 'Samsung',
    modelName: 'Galaxy S24',
    deviceType: 'Smartphone',
    osSupport: ['Android'],
    baseDrainPerMinute: 0.8,
    performanceFactor: 0.95,
    ageImpactFactor: 1.0,
    wifiImpactFactor: 0.2
  },
  {
    company: 'Apple',
    modelName: 'iPhone 15 Pro',
    deviceType: 'Smartphone',
    osSupport: ['iOS'],
    baseDrainPerMinute: 0.6,
    performanceFactor: 0.9,
    ageImpactFactor: 0.8,
    wifiImpactFactor: 0.2
  },
  {
    company: 'Google',
    modelName: 'Pixel 8',
    deviceType: 'Smartphone',
    osSupport: ['Android'],
    baseDrainPerMinute: 0.75,
    performanceFactor: 0.92,
    ageImpactFactor: 1.0,
    wifiImpactFactor: 0.2
  },
  {
    company: 'OnePlus',
    modelName: '12R',
    deviceType: 'Smartphone',
    osSupport: ['Android'],
    baseDrainPerMinute: 0.85,
    performanceFactor: 1.0,
    ageImpactFactor: 1.1,
    wifiImpactFactor: 0.2
  },
  {
    company: 'Xiaomi',
    modelName: 'Redmi Note 13',
    deviceType: 'Smartphone',
    osSupport: ['Android'],
    baseDrainPerMinute: 0.9,
    performanceFactor: 1.05,
    ageImpactFactor: 1.2,
    wifiImpactFactor: 0.2
  },
  {
    company: 'Dell',
    modelName: 'XPS 15',
    deviceType: 'Laptop',
    osSupport: ['Windows'],
    baseDrainPerMinute: 1.2,
    performanceFactor: 1.1,
    ageImpactFactor: 1.0,
    wifiImpactFactor: 0.2
  },
  {
    company: 'Lenovo',
    modelName: 'ThinkPad X1',
    deviceType: 'Laptop',
    osSupport: ['Windows'],
    baseDrainPerMinute: 1.0,
    performanceFactor: 1.0,
    ageImpactFactor: 0.9,
    wifiImpactFactor: 0.2
  },
  {
    company: 'Apple',
    modelName: 'MacBook Air M2',
    deviceType: 'Laptop',
    osSupport: ['Windows'],
    baseDrainPerMinute: 0.7,
    performanceFactor: 0.85,
    ageImpactFactor: 0.7,
    wifiImpactFactor: 0.2
  }
];

async function seedDatabase() {
  const count = await Device.countDocuments();
  if (count === 0) {
    await Device.insertMany(seedDevices);
    console.log('Seeded device database with', seedDevices.length, 'devices');
  }
}

mongoose
  .connect(MONGO_URI)
  .then(async () => {
    console.log('Connected to MongoDB');
    await seedDatabase();
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });
