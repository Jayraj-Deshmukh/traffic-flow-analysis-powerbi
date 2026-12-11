// validate_data.js
const fs = require('fs');
const path = require('path');

const csvPath = path.join(__dirname, 'traffic_data.csv');
const lines = fs.readFileSync(csvPath, 'utf8').trim().split(/\r?\n/);
const headers = lines[0].split(',');
console.log('Total records (excl header):', lines.length - 1);

const records = lines.slice(1).map(line => {
  // simple csv regex
  const parts = line.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || line.split(',');
  return {
    raw: line
  };
});

// Parse manually
const parsed = [];
for (let i = 1; i < lines.length; i++) {
  const line = lines[i];
  const regex = /(?:^|,)(?:"([^"]*)"|([^,]*))/g;
  let matches = [];
  let match;
  while ((match = regex.exec(line)) !== null) {
    matches.push(match[1] !== undefined ? match[1] : match[2]);
    if (regex.lastIndex === line.length) break;
  }
  // Remove trailing empty match if line ends with comma or trailing regex artifact
  if (matches.length > 8) matches = matches.slice(0, 8);
  
  parsed.push({
    Date: matches[0],
    Time: matches[1],
    Location: matches[2],
    Vehicle_Type: matches[3],
    Vehicle_Count: matches[4] !== '' ? parseInt(matches[4], 10) : null,
    Average_Speed: matches[5] !== '' ? parseFloat(matches[5]) : null,
    Traffic_Density: matches[6],
    Weather: matches[7]
  });
}

const dates = new Set(parsed.map(p => p.Date));
const hours = new Set(parsed.map(p => p.Time ? p.Time.split(':')[0] : ''));
const locations = new Set(parsed.map(p => p.Location));
const vTypes = new Set(parsed.map(p => p.Vehicle_Type));
const densities = {};
const weathers = {};

let totalVehicles = 0;
let validCountRows = 0;
let maxVehicles = -Infinity;
let minVehicles = Infinity;

let totalSpeed = 0;
let validSpeedRows = 0;
let minSpeed = Infinity;
let maxSpeed = -Infinity;

let missingWeather = 0;
let missingSpeed = 0;

parsed.forEach(p => {
  densities[p.Traffic_Density] = (densities[p.Traffic_Density] || 0) + 1;
  weathers[p.Weather || '(blank)'] = (weathers[p.Weather || '(blank)'] || 0) + 1;

  if (p.Vehicle_Count !== null && !isNaN(p.Vehicle_Count)) {
    totalVehicles += p.Vehicle_Count;
    validCountRows++;
    if (p.Vehicle_Count > maxVehicles) maxVehicles = p.Vehicle_Count;
    if (p.Vehicle_Count < minVehicles) minVehicles = p.Vehicle_Count;
  }

  if (p.Average_Speed !== null && !isNaN(p.Average_Speed)) {
    totalSpeed += p.Average_Speed;
    validSpeedRows++;
    if (p.Average_Speed > maxSpeed) maxSpeed = p.Average_Speed;
    if (p.Average_Speed < minSpeed) minSpeed = p.Average_Speed;
  } else {
    missingSpeed++;
  }

  if (!p.Weather) missingWeather++;
});

console.log('--- DATASET VALIDATION SUMMARY ---');
console.log('Distinct Dates (' + dates.size + '):', [...dates].sort());
console.log('Distinct Hours (' + hours.size + '):', [...hours].sort((a,b)=>parseInt(a)-parseInt(b)));
console.log('Distinct Locations (' + locations.size + '):', [...locations]);
console.log('Distinct Vehicle Types (' + vTypes.size + '):', [...vTypes]);
console.log('Traffic Density counts:', densities);
console.log('Weather counts:', weathers);
console.log('Missing Weather count:', missingWeather);
console.log('Missing Average_Speed count:', missingSpeed);
console.log('Total Vehicles:', totalVehicles);
console.log('Average Vehicle Count per Record:', (totalVehicles / validCountRows).toFixed(2));
console.log('Min Vehicle Count:', minVehicles, '| Max Vehicle Count:', maxVehicles);
console.log('Average Speed (km/h):', (totalSpeed / validSpeedRows).toFixed(2));
console.log('Min Speed:', minSpeed, '| Max Speed:', maxSpeed);
console.log('High Density Records:', densities['High']);
