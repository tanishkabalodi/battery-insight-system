const APP_WEIGHTS = {
  YouTube: 1.5,
  Instagram: 1.2,
  WhatsApp: 0.6,
  Chrome: 1.0,
  Gaming: 2.0,
  Camera: 1.8
};

const OS_IMPACT = {
  Android: 0.3,
  iOS: -0.1,
  Windows: 0.2
};

function parseVersionNumber(osVersion) {
  const match = String(osVersion).match(/(\d+(?:\.\d+)?)/);
  return match ? parseFloat(match[1]) : 0;
}

function getVersionImpact(os, osVersion) {
  const version = parseVersionNumber(osVersion);

  if (os === 'Android') {
    if (version < 10) return 0.5;
    if (version < 12) return 0.3;
    if (version < 14) return 0.2;
    return -0.1;
  }

  if (os === 'iOS') {
    if (version < 14) return 0.5;
    if (version < 16) return 0.3;
    if (version < 17) return 0.2;
    return -0.1;
  }

  if (os === 'Windows') {
    if (version < 10) return 0.5;
    if (version < 11) return 0.3;
    return -0.1;
  }

  return 0.2;
}

function getOsImpact(os) {
  return OS_IMPACT[os] ?? 0;
}

function getAgeImpact(deviceAgeMonths) {
  return (deviceAgeMonths / 12) * 0.1;
}

function getWifiImpact(wifi) {
  return wifi ? -0.2 : 0;
}

function getAppsImpact(selectedApps) {
  const sum = (selectedApps || []).reduce((total, app) => {
    return total + (APP_WEIGHTS[app] || 0);
  }, 0);
  return sum * 0.3;
}

function calculateDrainPerMinute(device, os, osVersion, deviceAgeMonths, wifi, selectedApps) {
  const base = device.baseDrainPerMinute;
  const osImpact = getOsImpact(os);
  const versionImpact = getVersionImpact(os, osVersion);
  const ageImpact = getAgeImpact(deviceAgeMonths);
  const wifiImpact = getWifiImpact(wifi);
  const appsImpact = getAppsImpact(selectedApps);

  return (
    base * device.performanceFactor +
    osImpact +
    versionImpact +
    ageImpact +
    wifiImpact +
    appsImpact
  );
}

function simulateBatteryDrain(currentBatteryPercentage, drainPerMinute, durationMinutes) {
  const perMinuteData = [];
  let battery = currentBatteryPercentage;

  for (let minute = 1; minute <= durationMinutes; minute++) {
    battery = Math.max(0, battery - drainPerMinute);
    perMinuteData.push({
      minute,
      battery: Math.round(battery * 100) / 100
    });
  }

  return perMinuteData;
}

function predict(device, params) {
  const {
    OS,
    osVersion,
    deviceAge,
    currentBatteryPercentage,
    wifi,
    selectedApps,
    durationMinutes
  } = params;

  const drainPerMinute = calculateDrainPerMinute(
    device,
    OS,
    osVersion,
    deviceAge,
    wifi,
    selectedApps
  );

  const totalDrain = Math.round(drainPerMinute * durationMinutes * 100) / 100;
  const remainingBattery = Math.max(0, currentBatteryPercentage - totalDrain);
  const perMinuteData = simulateBatteryDrain(
    currentBatteryPercentage,
    drainPerMinute,
    durationMinutes
  );

  return {
    totalDrain,
    remainingBattery: Math.round(remainingBattery * 100) / 100,
    drainPerMinute: Math.round(drainPerMinute * 100) / 100,
    perMinuteData,
    selectedApps: selectedApps || []
  };
}

module.exports = {
  APP_WEIGHTS,
  calculateDrainPerMinute,
  simulateBatteryDrain,
  predict
};
