🚀 Battery Drain Prediction System

A rule-based simulation app that predicts smartphone battery drain based on device type, OS version, app usage, WiFi state, and runtime conditions. It provides minute-by-minute battery behavior visualization using charts and stores prediction history in MongoDB.

📌 Features
📱 Device-based battery drain simulation
⚙️ Rule-based prediction engine (no ML)
📊 Minute-by-minute battery visualization (Chart.js)
💾 Save prediction history in MongoDB
📡 REST API for devices and predictions
🔄 Auto-seeding of device database on startup

## Tech Stack

- Node.js
- Express
- MongoDB + Mongoose
- Chart.js
- Vanilla HTML, CSS, and JavaScript

## Project Structure

- `server.js` - app entry point, MongoDB connection, seeding, and route registration
- `models/Device.js` - device schema
- `routes/deviceRoutes.js` - device listing API
- `routes/predictRoutes.js` - prediction and save APIs
- `utils/calculator.js` - battery drain calculation logic
- `public/index.html` - frontend UI
- `public/app.js` - frontend behavior and API calls
- `public/chart.js` - local Chart.js bundle used by the UI

## Requirements

- Node.js 18 or newer is recommended
- MongoDB running locally or accessible through a connection string

## Setup

1. Install dependencies:

```bash
npm install
```

2. Start MongoDB if you are using a local database.

3. Start the server:

```bash
npm start
```

4. Open the app in your browser:

```text
http://localhost:3000
```

## Environment Variables

The app supports these optional variables:

- `PORT` - server port, defaults to `3000`
- `MONGO_URI` - MongoDB connection string, defaults to `mongodb://127.0.0.1:27017/battery-drain`

Example:

```bash
PORT=3000 MONGO_URI=mongodb://127.0.0.1:27017/battery-drain npm start
```

## How It Works

When the server starts, it connects to MongoDB and seeds a set of sample devices if the database is empty. The frontend loads those devices into a dropdown, lets the user configure runtime conditions, and sends the form data to the prediction endpoint.

The calculator combines device-specific values with OS version, device age, WiFi status, and selected apps to estimate drain per minute. The UI then displays the total drain, remaining battery, a minute-by-minute table, and a line chart.

## API Endpoints

### `GET /devices`

Returns all seeded devices sorted by company and model name.

### `POST /predict`

Runs a battery drain prediction.

Request body fields:

- `deviceId`
- `OS`
- `osVersion`
- `deviceAge`
- `currentBatteryPercentage`
- `wifi`
- `selectedApps`
- `durationMinutes`

Example response fields:

- `totalDrain`
- `remainingBattery`
- `drainPerMinute`
- `perMinuteData`

### `POST /save`

Saves a completed prediction to MongoDB.

Request body includes the original form data plus:

- `totalDrain`
- `remainingBattery`
- `perMinuteData`

## Prediction Logic

The prediction engine uses:

- base drain for the selected device
- device performance factor
- OS-specific impact
- OS version impact
- device age impact
- WiFi impact
- app usage weights for YouTube, Instagram, WhatsApp, Chrome, Gaming, and Camera

All calculations are rule-based, not machine learning based.

## Notes

- The app expects MongoDB to be reachable before startup.
- Device records are inserted only when the collection is empty.
- The local Chart.js bundle is loaded from `public/chart.js`, so no external CDN is required.

## License

No license file is included in this repository.