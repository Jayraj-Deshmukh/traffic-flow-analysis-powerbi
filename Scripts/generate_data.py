# generate_data.py
# Academic Project: Traffic Flow Analysis Using Power BI
# Purpose: Script to generate simulated realistic traffic dataset.

import random
import csv
from datetime import datetime, timedelta

def generate_traffic_data(output_file='traffic_data.csv', seed=20261021):
    random.seed(seed)
    
    locations = [
        {'name': 'Central Expressway', 'base_speed': 75, 'speed_floor': 22, 'vol_mult': 1.35},
        {'name': 'Downtown Commercial Corridor', 'base_speed': 45, 'speed_floor': 14, 'vol_mult': 1.25},
        {'name': 'North River Bridge', 'base_speed': 52, 'speed_floor': 16, 'vol_mult': 1.10},
        {'name': 'Airport Expressway', 'base_speed': 70, 'speed_floor': 28, 'vol_mult': 0.95},
        {'name': 'Westside Ring Road', 'base_speed': 68, 'speed_floor': 24, 'vol_mult': 0.85}
    ]

    vehicle_types = [
        {'type': 'Car', 'weight': 0.50, 'count_base': 120, 'speed_delta': 0},
        {'type': 'Motorcycle', 'weight': 0.24, 'count_base': 65, 'speed_delta': 4},
        {'type': 'Bus', 'weight': 0.13, 'count_base': 25, 'speed_delta': -7},
        {'type': 'Truck', 'weight': 0.13, 'count_base': 22, 'speed_delta': -11}
    ]

    day_weather_pattern = [
        'Clear', 'Clear', 'Overcast', 'Rainy', 'Clear', 'Clear', 'Clear',
        'Overcast', 'Rainy', 'Foggy', 'Clear', 'Clear', 'Rainy', 'Clear'
    ]

    start_date = datetime(2026, 10, 5)
    rows = []

    for d in range(14):
        current_date = start_date + timedelta(days=d)
        date_str = current_date.strftime('%Y-%m-%d')
        is_weekend = current_date.weekday() >= 5
        base_weather = day_weather_pattern[d]

        for hour in range(24):
            # Commuting profile
            is_peak = False
            if not is_weekend:
                if 7 <= hour <= 9:
                    time_factor = 1.35 + random.uniform(0, 0.25)
                    is_peak = True
                elif 17 <= hour <= 19:
                    time_factor = 1.45 + random.uniform(0, 0.30)
                    is_peak = True
                elif 10 <= hour <= 16:
                    time_factor = 0.75 + random.uniform(0, 0.20)
                elif 20 <= hour <= 22:
                    time_factor = 0.55 + random.uniform(0, 0.15)
                elif hour in (6, 23):
                    time_factor = 0.35 + random.uniform(0, 0.10)
                else:
                    time_factor = 0.15 + random.uniform(0, 0.08)
            else:
                if 11 <= hour <= 18:
                    time_factor = 0.95 + random.uniform(0, 0.25)
                elif 19 <= hour <= 22:
                    time_factor = 0.80 + random.uniform(0, 0.20)
                elif 8 <= hour <= 10:
                    time_factor = 0.55 + random.uniform(0, 0.15)
                else:
                    time_factor = 0.20 + random.uniform(0, 0.10)

            records_count = random.randint(3, 4) if is_peak else (random.randint(2, 3) if 10 <= hour <= 21 else random.randint(1, 2))
            sampled_locs = random.sample(locations, min(records_count, len(locations)))

            for loc in sampled_locs:
                # Dynamic weights
                weights = []
                for v in vehicle_types:
                    w = v['weight']
                    if v['type'] == 'Truck':
                        w = 0.04 if is_weekend else (0.25 if hour >= 22 or hour <= 5 else 0.12)
                    elif v['type'] == 'Bus' and (hour >= 23 or hour <= 4):
                        w = 0.02
                    weights.append(w)

                v_chosen = random.choices(vehicle_types, weights=weights, k=1)[0]
                count = round(v_chosen['count_base'] * loc['vol_mult'] * time_factor * random.uniform(0.85, 1.15))
                count = max(2, count)

                weather = base_weather
                if base_weather == 'Clear' and random.random() < 0.05:
                    weather = 'Overcast'
                elif base_weather == 'Rainy' and hour < 6 and random.random() < 0.2:
                    weather = 'Foggy'

                # Greenshields speed degradation model
                reduction = min(max(count / (v_chosen['count_base'] * 1.8), 0.1), 0.75)
                speed = loc['base_speed'] * (1 - reduction * 0.65) + v_chosen['speed_delta']

                if weather == 'Rainy':
                    speed *= random.uniform(0.78, 0.88)
                elif weather == 'Foggy':
                    speed *= random.uniform(0.80, 0.89)
                elif weather == 'Overcast':
                    speed *= random.uniform(0.95, 0.99)

                speed = max(loc['speed_floor'] + random.uniform(0, 4), speed)
                speed = min(loc['base_speed'] + random.uniform(0, 5), speed)
                speed = round(speed, 1)

                if count >= 130 or speed <= 28:
                    density = 'High'
                elif count >= 50 or speed <= 46:
                    density = 'Medium'
                else:
                    density = 'Low'

                time_str = f"{hour:02d}:00:00"
                rows.append({
                    'Date': date_str,
                    'Time': time_str,
                    'Location': loc['name'],
                    'Vehicle_Type': v_chosen['type'],
                    'Vehicle_Count': count,
                    'Average_Speed': speed,
                    'Traffic_Density': density,
                    'Weather': weather
                })

    # Simulated missing values for demonstration of Power Query cleaning
    missing_indices = [45, 182, 320, 510, 680]
    for idx in missing_indices:
        if idx < len(rows):
            if idx in (182, 510):
                rows[idx]['Average_Speed'] = ""
            else:
                rows[idx]['Weather'] = ""

    # Export to CSV
    headers = ['Date', 'Time', 'Location', 'Vehicle_Type', 'Vehicle_Count', 'Average_Speed', 'Traffic_Density', 'Weather']
    with open(output_file, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=headers)
        writer.writeheader()
        writer.writerows(rows)

    print(f"Generated {len(rows)} rows into {output_file}")

if __name__ == '__main__':
    generate_traffic_data()
