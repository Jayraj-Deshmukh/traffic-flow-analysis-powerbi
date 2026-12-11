// generate_data.js
// Generates simulated realistic traffic dataset for Traffic Flow Analysis Power BI Project.
// Seeded pseudo-random generator for complete determinism and reproducibility.

const fs = require('fs');
const path = require('path');

// Simple Mulberry32 PRNG
function mulberry32(a) {
  return function() {
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = mulberry32(20261021);

function randBetween(min, max) {
  return min + rng() * (max - min);
}

function randInt(min, max) {
  return Math.floor(randBetween(min, max + 1));
}

function pickWeighted(items, weights) {
  const r = rng();
  let acc = 0;
  for (let i = 0; i < items.length; i++) {
    acc += weights[i];
    if (r <= acc) return items[i];
  }
  return items[items.length - 1];
}

const LOCATIONS = [
  { name: 'Central Expressway', baseSpeed: 75, speedFloor: 22, volumeMult: 1.35 },
  { name: 'Downtown Commercial Corridor', baseSpeed: 45, speedFloor: 14, volumeMult: 1.25 },
  { name: 'North River Bridge', baseSpeed: 52, speedFloor: 16, volumeMult: 1.10 },
  { name: 'Airport Expressway', baseSpeed: 70, speedFloor: 28, volumeMult: 0.95 },
  { name: 'Westside Ring Road', baseSpeed: 68, speedFloor: 24, volumeMult: 0.85 }
];

const VEHICLE_TYPES = [
  { type: 'Car', weight: 0.50, countBase: 120, speedDelta: 0 },
  { type: 'Motorcycle', weight: 0.24, countBase: 65, speedDelta: +4 },
  { type: 'Bus', weight: 0.13, countBase: 25, speedDelta: -7 },
  { type: 'Truck', weight: 0.13, countBase: 22, speedDelta: -11 }
];

// Date range: 14 days (2026-10-05 to 2026-10-18)
// Oct 5, 2026 is Monday. Oct 18 is Sunday.
const START_DATE = new Date('2026-10-05T00:00:00');
const DAYS_COUNT = 14;

// Weather patterns per day
const DAY_WEATHER = [
  'Clear',    // Oct 05 Mon
  'Clear',    // Oct 06 Tue
  'Overcast', // Oct 07 Wed
  'Rainy',    // Oct 08 Thu
  'Clear',    // Oct 09 Fri
  'Clear',    // Oct 10 Sat
  'Clear',    // Oct 11 Sun
  'Overcast', // Oct 12 Mon
  'Rainy',    // Oct 13 Tue
  'Foggy',    // Oct 14 Wed
  'Clear',    // Oct 15 Thu
  'Clear',    // Oct 16 Fri
  'Rainy',    // Oct 17 Sat
  'Clear'     // Oct 18 Sun
];

const rows = [];

// Let's generate records across the 14 days
// Targeting around 800 rows (e.g. 57-58 rows per day)
// Each day we sample across all 24 hours
for (let d = 0; d < DAYS_COUNT; d++) {
  const currentDate = new Date(START_DATE);
  currentDate.setDate(START_DATE.getDate() + d);
  const y = currentDate.getFullYear();
  const m = String(currentDate.getMonth() + 1).padStart(2, '0');
  const dayNum = String(currentDate.getDate()).padStart(2, '0');
  const dateStr = `${y}-${m}-${dayNum}`;
  const dayOfWeek = currentDate.getDay(); // 0 is Sunday, 6 is Saturday
  const isWeekend = (dayOfWeek === 0 || dayOfWeek === 6);
  const baseDayWeather = DAY_WEATHER[d];

  // For each hour of the day
  for (let hour = 0; hour < 24; hour++) {
    // Determine traffic profile factor for this hour
    let timeFactor = 0.25; // default night/early morning
    let isPeak = false;

    if (!isWeekend) {
      // Weekday profile
      if (hour >= 7 && hour <= 9) {
        // Morning Peak
        timeFactor = 1.35 + randBetween(0, 0.25);
        isPeak = true;
      } else if (hour >= 17 && hour <= 19) {
        // Evening Peak
        timeFactor = 1.45 + randBetween(0, 0.30);
        isPeak = true;
      } else if (hour >= 10 && hour <= 16) {
        // Midday
        timeFactor = 0.75 + randBetween(0, 0.20);
      } else if (hour >= 20 && hour <= 22) {
        // Evening wind-down
        timeFactor = 0.55 + randBetween(0, 0.15);
      } else if (hour === 6 || hour === 23) {
        timeFactor = 0.35 + randBetween(0, 0.10);
      } else {
        // Deep night (0-5)
        timeFactor = 0.15 + randBetween(0, 0.08);
      }
    } else {
      // Weekend profile: smoother bell curve with midday peak
      if (hour >= 11 && hour <= 18) {
        timeFactor = 0.95 + randBetween(0, 0.25);
      } else if (hour >= 19 && hour <= 22) {
        timeFactor = 0.80 + randBetween(0, 0.20);
      } else if (hour >= 8 && hour <= 10) {
        timeFactor = 0.55 + randBetween(0, 0.15);
      } else {
        timeFactor = 0.20 + randBetween(0, 0.10);
      }
    }

    // Number of records generated for this hour (varies: 2 during night, 3-4 during midday, 4-5 during peak)
    let recordsThisHour = 2;
    if (isPeak) {
      recordsThisHour = randInt(3, 4);
    } else if (hour >= 10 && hour <= 21) {
      recordsThisHour = randInt(2, 3);
    } else {
      recordsThisHour = randInt(1, 2);
    }

    // Pick random distinct locations for this hour
    const shuffledLocs = [...LOCATIONS].sort(() => rng() - 0.5).slice(0, recordsThisHour);

    for (let loc of shuffledLocs) {
      // Pick vehicle type
      const vChoice = pickWeighted(
        VEHICLE_TYPES,
        VEHICLE_TYPES.map(v => {
          // Adjust truck weight on weekends (fewer trucks) or night (more trucks)
          if (v.type === 'Truck') {
            if (isWeekend) return 0.04;
            if (hour >= 22 || hour <= 5) return 0.25;
            return 0.12;
          }
          if (v.type === 'Bus' && (hour >= 23 || hour <= 4)) return 0.02;
          return v.weight;
        })
      );

      // Hourly count calculation
      let count = Math.round(vChoice.countBase * loc.volumeMult * timeFactor * randBetween(0.85, 1.15));
      if (count < 2) count = randInt(2, 6);

      // Weather variation for this hour (mostly day weather, small chance of shifting)
      let weather = baseDayWeather;
      if (baseDayWeather === 'Clear' && rng() < 0.05) weather = 'Overcast';
      if (baseDayWeather === 'Rainy' && hour < 6 && rng() < 0.2) weather = 'Foggy';

      // Speed calculation based on Greenshields model (density/count inversely relates to speed)
      let speedReductionPct = (count / (vChoice.countBase * 1.8));
      speedReductionPct = Math.min(Math.max(speedReductionPct, 0.1), 0.75);

      let calcSpeed = loc.baseSpeed * (1 - speedReductionPct * 0.65) + vChoice.speedDelta;
      
      // Weather penalties
      if (weather === 'Rainy') calcSpeed *= randBetween(0.78, 0.88);
      if (weather === 'Foggy') calcSpeed *= randBetween(0.80, 0.89);
      if (weather === 'Overcast') calcSpeed *= randBetween(0.95, 0.99);

      // Ensure speed stays within realistic road boundaries
      calcSpeed = Math.max(loc.speedFloor + randBetween(0, 4), calcSpeed);
      calcSpeed = Math.min(loc.baseSpeed + randBetween(0, 5), calcSpeed);
      calcSpeed = Math.round(calcSpeed * 10) / 10; // 1 decimal place

      // Traffic density category
      let density = 'Low';
      if (count >= 130 || calcSpeed <= 28) {
        density = 'High';
      } else if (count >= 50 || calcSpeed <= 46) {
        density = 'Medium';
      } else {
        density = 'Low';
      }

      // Time string format: HH:00:00
      const timeStr = `${hour.toString().padStart(2, '0')}:00:00`;

      rows.push({
        Date: dateStr,
        Time: timeStr,
        Location: loc.name,
        Vehicle_Type: vChoice.type,
        Vehicle_Count: count,
        Average_Speed: calcSpeed,
        Traffic_Density: density,
        Weather: weather
      });
    }
  }
}

console.log(`Generated ${rows.length} rows.`);

// Let's introduce 5 realistic missing/empty sensor dropouts for the Power Query cleaning demonstration
// e.g., 2 blank Weather entries and 2 blank Average_Speed entries, clearly recorded for cleaning practice
const missingIndices = [45, 182, 320, 510, 680];
rows[45].Weather = ""; // Missing weather due to sensor offline
rows[182].Average_Speed = ""; // Missing speed reading
rows[320].Weather = ""; // Missing weather
rows[510].Average_Speed = ""; // Missing speed reading
rows[680].Weather = ""; // Missing weather

// Write CSV
const headers = ['Date', 'Time', 'Location', 'Vehicle_Type', 'Vehicle_Count', 'Average_Speed', 'Traffic_Density', 'Weather'];
const csvContent = [
  headers.join(','),
  ...rows.map(r => [
    r.Date,
    r.Time,
    `"${r.Location}"`,
    r.Vehicle_Type,
    r.Vehicle_Count,
    r.Average_Speed,
    r.Traffic_Density,
    r.Weather ? `"${r.Weather}"` : ''
  ].join(','))
].join('\r\n');

const outputPath = path.join(__dirname, 'traffic_data.csv');
fs.writeFileSync(outputPath, csvContent, 'utf8');
console.log(`Saved traffic_data.csv to ${outputPath} (${Buffer.byteLength(csvContent)} bytes)`);
