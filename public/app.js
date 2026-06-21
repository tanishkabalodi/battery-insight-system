let lastPrediction = null;
let lastFormData = null;
let batteryChart = null;

function renderBatteryChart(chartData) {
  const canvas = document.getElementById('battery-chart');
  const ctx = canvas.getContext('2d');

  if (batteryChart) {
    batteryChart.destroy();
  }

  const labels = chartData.map((d) => d.minute);
  const values = chartData.map((d) => d.battery);

  batteryChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Battery %',
          data: values,
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.15)',
          fill: true,
          tension: 0.3,
          pointRadius: chartData.length > 30 ? 0 : 4,
          pointHoverRadius: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          title: { display: true, text: 'Minutes', color: '#8b9cb3' },
          ticks: { color: '#8b9cb3' },
          grid: { color: 'rgba(45, 58, 79, 0.5)' }
        },
        y: {
          min: 0,
          max: 100,
          title: { display: true, text: 'Battery %', color: '#8b9cb3' },
          ticks: { color: '#8b9cb3' },
          grid: { color: 'rgba(45, 58, 79, 0.5)' }
        }
      },
      plugins: {
        legend: { labels: { color: '#e8edf4' } }
      }
    }
  });
}

const deviceSelect = document.getElementById('device');
const wifiCheckbox = document.getElementById('wifi');
const wifiLabel = document.getElementById('wifi-label');
const form = document.getElementById('prediction-form');
const resultsSection = document.getElementById('results');
const saveBtn = document.getElementById('save-btn');

wifiCheckbox.addEventListener('change', () => {
  wifiLabel.textContent = wifiCheckbox.checked ? 'On' : 'Off';
});

async function loadDevices() {
  try {
    const res = await fetch('/devices');
    const devices = await res.json();

    devices.forEach((device) => {
      const option = document.createElement('option');
      option.value = device._id;
      option.textContent = `${device.company} — ${device.modelName}`;
      option.dataset.osSupport = JSON.stringify(device.osSupport || []);
      deviceSelect.appendChild(option);
    });
  } catch {
    alert('Failed to load devices. Is the server running?');
  }
}

deviceSelect.addEventListener('change', () => {
  const selected = deviceSelect.selectedOptions[0];
  if (!selected || !selected.dataset.osSupport) return;

  const osSupport = JSON.parse(selected.dataset.osSupport);
  const osSelect = document.getElementById('os');
  if (osSupport.length === 1) {
    osSelect.value = osSupport[0];
  }
});

function getSelectedApps() {
  return Array.from(document.querySelectorAll('input[name="app"]:checked')).map(
    (el) => el.value
  );
}

function getFormData() {
  return {
    deviceId: deviceSelect.value,
    OS: document.getElementById('os').value,
    osVersion: document.getElementById('os-version').value,
    deviceAge: Number(document.getElementById('device-age').value),
    currentBatteryPercentage: Number(document.getElementById('battery').value),
    wifi: wifiCheckbox.checked,
    selectedApps: getSelectedApps(),
    durationMinutes: Number(document.getElementById('duration').value)
  };
}

function renderResults(data, formData) {
  const duration = formData.durationMinutes;

  document.getElementById('drain-text').textContent =
    `Battery will drain ${data.totalDrain}% in ${duration} minutes`;
  document.getElementById('remaining-text').textContent =
    `Remaining battery: ${data.remainingBattery}%`;

  const warningEl = document.getElementById('warning');
  if (data.remainingBattery < 30) {
    warningEl.classList.remove('hidden');
  } else {
    warningEl.classList.add('hidden');
  }

  const tbody = document.querySelector('#minute-table tbody');
  tbody.innerHTML = '';

  const chartData = [
    { minute: 0, battery: formData.currentBatteryPercentage },
    ...data.perMinuteData
  ];

  chartData.forEach((row) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${row.minute}</td><td>${row.battery}%</td>`;
    tbody.appendChild(tr);
  });

  renderBatteryChart(chartData);

  resultsSection.classList.remove('hidden');
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const formData = getFormData();
  if (!formData.deviceId) {
    alert('Please select a device');
    return;
  }

  try {
    const res = await fetch('/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });

    if (!res.ok) {
      const err = await res.json();
      alert(err.error || 'Prediction failed');
      return;
    }

    const data = await res.json();
    lastPrediction = data;
    lastFormData = formData;
    renderResults(data, formData);
  } catch {
    alert('Failed to connect to server');
  }
});

saveBtn.addEventListener('click', async () => {
  if (!lastPrediction || !lastFormData) return;

  try {
    const res = await fetch('/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...lastFormData,
        totalDrain: lastPrediction.totalDrain,
        remainingBattery: lastPrediction.remainingBattery,
        perMinuteData: lastPrediction.perMinuteData
      })
    });

    if (!res.ok) {
      alert('Failed to save prediction');
      return;
    }

    alert('Prediction saved successfully');
  } catch {
    alert('Failed to save prediction');
  }
});

loadDevices();
