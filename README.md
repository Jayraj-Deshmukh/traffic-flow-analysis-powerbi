# Traffic Flow Analysis Using Power BI

An academic data analytics project designed to evaluate urban traffic patterns, congestion bottlenecks, peak commuting hours, vehicle fleet composition, and the empirical relationship between vehicular volume and speed.

> [!NOTE]
> **Dataset Labeling**: All data utilized in this project (`traffic_data.csv`) is **simulated urban sensor telemetry** generated using reproducible algorithmic models based on transportation engineering principles (Greenshields traffic stream theory). It is explicitly designated for academic analysis and dashboard demonstration purposes.

---

## 1. Project Overview

Traffic congestion in metropolitan transit corridors presents significant infrastructure, economic, and environmental challenges. This project develops an end-to-end Business Intelligence solution in **Microsoft Power BI Desktop** to ingest, cleanse, model, and visualize simulated traffic telemetry.

### Core Objectives
1. **Temporal Profiling**: Identify peak traffic hours and weekday vs. weekend distribution patterns.
2. **Spatial Evaluation**: Pinpoint high-load transit corridors and bottleneck locations.
3. **Fleet Composition**: Quantify the modal split across vehicle categories (Cars, Motorcycles, Buses, Trucks).
4. **Flow Dynamics**: Analyze the empirical trade-off between vehicular count and average vehicle speed under differing weather conditions.
5. **Interactive Exploration**: Enable traffic management stakeholders to drill down by date, location, and vehicle class.

---

## 2. Tech Stack

- **BI Platform**: Microsoft Power BI Desktop
- **ETL Engine**: Power Query (M Language) for data ingestion, missing-value imputation, type conversion, and temporal feature engineering
- **Analytical Calculations**: DAX (Data Analysis Expressions) for dynamic measures and KPI cards
- **Data Generator**: Node.js / Python scripts (provided for 100% deterministic reproducibility)
- **Data Storage**: Local CSV (`traffic_data.csv`) — *No cloud, database, or external APIs required.*

---

## 3. Dataset Description

The dataset simulates automated sensor checkpoint observations across five strategic arterial corridors over a two-week monitoring period (**October 5, 2026 – October 18, 2026**).

- **File Name**: `traffic_data.csv`
- **Total Records**: 767 rows (+ 1 header row)
- **Granularity**: Hourly classified traffic observations

### Data Dictionary

| Column Name | Data Type | Sample Values | Description |
| :--- | :--- | :--- | :--- |
| `Date` | Date (`YYYY-MM-DD`) | `2026-10-05` | Date of the sensor observation. |
| `Time` | Time (`HH:MM:SS`) | `08:00:00` | Timestamp marking the start of the observation hour. |
| `Location` | Text | `Central Expressway` | Monitored road corridor or checkpoint. |
| `Vehicle_Type` | Text | `Car`, `Bus`, `Motorcycle`, `Truck` | Classified vehicle category. |
| `Vehicle_Count` | Whole Number | `145` | Total number of vehicles recorded in the interval. |
| `Average_Speed` | Decimal Number | `28.5` | Mean vehicle velocity in kilometers per hour (km/h). |
| `Traffic_Density` | Text | `Low`, `Medium`, `High` | Qualitative congestion classification. |
| `Weather` | Text | `Clear`, `Rainy`, `Foggy`, `Overcast` | Ambient atmospheric weather condition. |

### Corridors Monitored
1. **Central Expressway**: Primary high-speed urban transit artery; highest overall throughput.
2. **Downtown Commercial Corridor**: High-density urban street grid subject to severe peak-hour delays.
3. **North River Bridge**: Geometric choke point with constrained lane capacity.
4. **Airport Expressway**: High-speed connector with steady inter-city vehicular volume.
5. **Westside Ring Road**: Suburban perimeter beltway carrying mixed freight and commuter traffic.

### Data Cleaning Simulation Notes
To facilitate a realistic academic demonstration of Power Query data cleansing capabilities, the dataset contains **5 deliberate sensor dropout anomalies**:
- 3 rows with blank `Weather` values (simulating weather station API downtime).
- 2 rows with blank `Average_Speed` values (simulating speed-radar calibration dropouts).
Step-by-step cleaning procedures for these rows are provided below.

---

## 4. Step-by-Step Setup & Power BI Implementation

Follow these exact steps in **Microsoft Power BI Desktop**:

### Step 1: Ingest the Dataset
1. Launch **Power BI Desktop**.
2. On the **Home** ribbon, click **Get Data** > **Text/CSV**.
3. Browse to and select `traffic_data.csv`.
4. In the preview window, ensure **Delimiter** is set to `Comma` and **Data Type Detection** is set to `Based on first 200 rows`.
5. Click **Transform Data** (Do NOT click Load directly; this opens Power Query Editor).

---

### Step 2: Data Cleaning & Feature Engineering in Power Query

1. **Verify Column Data Types**:
   Ensure each column header shows the correct data type symbol:
   - `Date` $\rightarrow$ **Date**
   - `Time` $\rightarrow$ **Time**
   - `Location` $\rightarrow$ **Text**
   - `Vehicle_Type` $\rightarrow$ **Text**
   - `Vehicle_Count` $\rightarrow$ **Whole Number (`123`)**
   - `Average_Speed` $\rightarrow$ **Decimal Number (`1.2`)**
   - `Traffic_Density` $\rightarrow$ **Text**
   - `Weather` $\rightarrow$ **Text**

2. **Clean Missing Values**:
   - **Weather Imputation**: Click on the `Weather` column header $\rightarrow$ Go to the **Transform** ribbon $\rightarrow$ Click **Replace Values**:
     - *Value To Find*: *(leave completely blank)*
     - *Replace With*: `Clear`
     - Click **OK**.
   - **Handling Incomplete Speed Readings**: Click the drop-down filter arrow on the `Average_Speed` column header $\rightarrow$ Uncheck `(null)` or `(blank)` $\rightarrow$ Click **OK** (or alternatively, replace blank values with the dataset baseline `39.0`).

3. **Derive Temporal Columns (`Hour`, `Day Name`, `Day of Week`, `Month Name`)**:
   - **Hour Field**: Select the `Time` column $\rightarrow$ Go to **Add Column** tab $\rightarrow$ Click **Time** dropdown $\rightarrow$ **Hour** $\rightarrow$ **Hour**. This creates an integer column named `Hour` (values `0` to `23`).
   - **Day Name Field**: Select the `Date` column $\rightarrow$ Go to **Add Column** tab $\rightarrow$ Click **Date** dropdown $\rightarrow$ **Day** $\rightarrow$ **Name of Day**. This creates a text column named `Day Name` (`Monday`, `Tuesday`, etc.).
   - **Day of Week (Sorting Index)**: Select `Date` column $\rightarrow$ Go to **Add Column** tab $\rightarrow$ Click **Date** dropdown $\rightarrow$ **Day** $\rightarrow$ **Day of Week**. This creates a numeric column (`0` to `6` or `1` to `7`) used to sort days chronologically.
   - **Month Name Field**: Select `Date` column $\rightarrow$ Go to **Add Column** tab $\rightarrow$ Click **Date** dropdown $\rightarrow$ **Month** $\rightarrow$ **Name of Month**. This creates `Month Name` (`October`).

4. **Apply Changes**:
   - On the **Home** tab of Power Query, click **Close & Apply**.

#### Optional: Direct M-Query Code
For instant ETL setup, open **Advanced Editor** in Power Query, replace the contents with the following snippet, and click **Done**:
```powerquery
let
    Source = Csv.Document(File.Contents("traffic_data.csv"),[Delimiter=",", Columns=8, Encoding=65001, QuoteStyle=QuoteStyle.Csv]),
    #"Promoted Headers" = Table.PromoteHeaders(Source, [PromoteAllScalars=true]),
    #"Changed Type" = Table.TransformColumnTypes(#"Promoted Headers",{
        {"Date", type date},
        {"Time", type time},
        {"Location", type text},
        {"Vehicle_Type", type text},
        {"Vehicle_Count", Int64.Type},
        {"Average_Speed", type number},
        {"Traffic_Density", type text},
        {"Weather", type text}
    }),
    #"Imputed Weather" = Table.ReplaceValue(#"Changed Type","", "Clear", Replacer.ReplaceValue, {"Weather"}),
    #"Filtered Clean Rows" = Table.SelectRows(#"Imputed Weather", each [Average_Speed] <> null and [Average_Speed] <> ""),
    #"Added Hour" = Table.AddColumn(#"Filtered Clean Rows", "Hour", each Time.Hour([Time]), Int64.Type),
    #"Added Day Name" = Table.AddColumn(#"Added Hour", "Day Name", each Date.DayOfWeekName([Date]), type text),
    #"Added Day of Week" = Table.AddColumn(#"Added Day Name", "Day of Week", each Date.DayOfWeek([Date], Day.Monday) + 1, Int64.Type),
    #"Added Month Name" = Table.AddColumn(#"Added Day of Week", "Month Name", each Date.MonthName([Date]), type text)
in
    #"Added Month Name"
```

---

### Step 3: Configure Column Sorting in Data View

To prevent Power BI from sorting the days of the week alphabetically (*Friday, Monday, Saturday, etc.*):
1. Switch to the **Table View** (left navigation bar).
2. Click on the `Day Name` column.
3. In the top ribbon under **Column Tools**, click **Sort by column** $\rightarrow$ select `Day of Week`.

---

## 5. DAX Measures

Create a dedicated measures group or add these measures to `traffic_data` by clicking **New Measure** on the **Modeling** or **Home** ribbon.

### 1. Total Vehicles
Aggregates the total number of vehicles observed across the active filter context:
```dax
Total Vehicles = 
SUM(traffic_data[Vehicle_Count])
```
*Formatting: Whole Number, comma separator (`#,##0`).*

### 2. Average Vehicle Count
Calculates the mean vehicular volume recorded per observation interval:
```dax
Average Vehicle Count = 
AVERAGE(traffic_data[Vehicle_Count])
```
*Formatting: Decimal Number (1 decimal place).*

### 3. Average Speed
Computes the mean vehicular velocity across the filtered roads and time windows:
```dax
Average Speed = 
AVERAGE(traffic_data[Average_Speed])
```
*Formatting: Decimal Number (1 decimal place, e.g. `39.0 km/h`).*

### 4. Maximum Traffic Volume
Identifies the highest recorded vehicular volume in a single sensor reading:
```dax
Maximum Traffic Volume = 
MAX(traffic_data[Vehicle_Count])
```
*Formatting: Whole Number (`#,##0`).*

### 5. High Traffic Records
Counts the frequency of severe congestion incidents:
```dax
High Traffic Records = 
CALCULATE(
    COUNTROWS(traffic_data),
    traffic_data[Traffic_Density] = "High"
)
```
*Formatting: Whole Number (`#,##0`).*

---

### Academic Extension Measures (Bonus)

```dax
// Share of monitored intervals experiencing severe congestion
% High Traffic Records = 
DIVIDE(
    [High Traffic Records],
    COUNTROWS(traffic_data),
    0
)

// Commuter peak volume (Hours 7-9 AM and 5-7 PM)
Peak Hours Volume = 
CALCULATE(
    [Total Vehicles],
    traffic_data[Hour] IN {7, 8, 9, 17, 18, 19}
)
```

---

## 6. Dashboard Page Design & Layout

The dashboard is structured into a cohesive single-page layout (16:9 canvas, $1280 \times 720\text{ px}$) engineered for executive monitoring and exploratory analysis.

```
+----------------------------------------------------------------------------------------------------+
|  TRAFFIC FLOW ANALYSIS DASHBOARD                 [Filter Date]    [Filter Location]  [Filter Type] |
+------------------------------+------------------------------+--------------------------------------+
|  KPI 1: TOTAL VEHICLES       |  KPI 2: AVERAGE SPEED        |  KPI 3: AVG TRAFFIC VOLUME           |
|  62,173                      |  39.0 km/h                   |  81.1 vehicles / hr                  |
+------------------------------+------------------------------+--------------------------------------+
|  VISUAL 1: LINE CHART                                       |  VISUAL 2: DONUT CHART               |
|  Traffic Volume by Hour (0 to 23)                            |  Vehicle Type Fleet Breakdown        |
|  [Bimodal peaks at 08:00 & 18:00]                            |  [Car ~52%, Bike ~24%, Bus, Truck]   |
+--------------------------------------------------------------+--------------------------------------+
|  VISUAL 3: CLUSTERED BAR CHART                              |  VISUAL 4: CLUSTERED COLUMN CHART    |
|  Total Traffic Volume by Location Corridor                   |  Traffic Volume by Day of Week       |
|  [Central Expressway & Downtown Corridor leading]            |  [Monday - Friday vs Sat - Sun]      |
+----------------------------------------------------------------------------------------------------+
```

### Visual Specifications

| Visual Item | Visual Type | Data Fields | Configuration & Formatting Notes |
| :--- | :--- | :--- | :--- |
| **Slicer 1** | Slicer | Field: `traffic_data[Date]` | Style: *Between* slider or dropdown calendar. |
| **Slicer 2** | Slicer | Field: `traffic_data[Location]` | Style: *Dropdown* with 'Select All' enabled. |
| **Slicer 3** | Slicer | Field: `traffic_data[Vehicle_Type]` | Style: *Tile* or *Dropdown*. |
| **KPI Card 1** | Card (new/classic) | Field: `[Total Vehicles]` | Callout value: 28pt bold. Label: "Total Vehicles Recorded". |
| **KPI Card 2** | Card (new/classic) | Field: `[Average Speed]` | Callout value: 28pt bold. Suffix: "km/h". Label: "Average Speed". |
| **KPI Card 3** | Card (new/classic) | Field: `[Average Vehicle Count]`| Callout value: 28pt bold. Label: "Average Volume per Interval". |
| **Visual 1** | Line Chart | **X-Axis**: `traffic_data[Hour]`<br>**Y-Axis**: `[Total Vehicles]` | Continuous axis $0$ to $23$. Enable Data Points and smooth line. Reveals morning (08:00) and evening (18:00) peaks. |
| **Visual 2** | Donut Chart | **Legend**: `traffic_data[Vehicle_Type]`<br>**Values**: `[Total Vehicles]` | Data Labels: *Category, percent of total*. Distinct palette for Car, Motorcycle, Bus, Truck. |
| **Visual 3** | Clustered Bar Chart | **Y-Axis**: `traffic_data[Location]`<br>**X-Axis**: `[Total Vehicles]` | Sorted descending by `Total Vehicles`. Enable Data Labels. Highlights corridor bottlenecks. |
| **Visual 4** | Clustered Column Chart | **X-Axis**: `traffic_data[Day Name]`<br>**Y-Axis**: `[Total Vehicles]` | Sorted by `Day of Week`. Shows commuter load on weekdays vs weekend leisure travel. |

---

## 7. Key Findings & Empirical Observations

Based on the simulated dataset analysis:
1. **Bimodal Commuting Curves**:
   - Traffic volume exhibits sharp morning spikes between **07:00 and 09:00** (peaking at ~08:00) and evening spikes between **17:00 and 19:00** (peaking at ~18:00).
   - Deep off-peak valleys occur between **01:00 and 05:00**, where hourly volume drops by >80%.
2. **Speed-Density Inverse Relationship**:
   - In peak periods, vehicular density reaches `High` and average speeds plummet from a free-flow $65\text{–}75\text{ km/h}$ down to $18\text{–}26\text{ km/h}$ on the `Downtown Commercial Corridor` and `North River Bridge`.
3. **Corridor Vulnerabilities**:
   - `Central Expressway` bears the largest aggregate vehicular load (~35% of total volume), while `Downtown Commercial Corridor` experiences the highest proportion of `High` density congestion incidents due to lower capacity.
4. **Adverse Weather Penalty**:
   - `Rainy` and `Foggy` weather conditions induce an average speed reduction of **15% to 22%**, aggravating queue lengths during transition hours.

---

## 8. Limitations & Future Scope

### Current Academic Limitations
- **Synthetic Data**: Telemetry is generated via heuristic traffic simulations rather than direct induction-loop or radar hardware feeds.
- **Temporal Sample**: Spans a two-week window (14 days), capturing weekly periodicity but lacking seasonal or holiday trends.
- **Absence of Lane-Level Geometry**: Data aggregates corridors without distinguishing between individual lane closures, toll gates, or ramp meters.

### Future Scope & Enhancements
- **IoT & Live Telemetry Ingestion**: Connect Power BI to Azure Event Hubs or Apache Kafka for real-time live-streaming traffic dashboards.
- **Geospatial Mapping**: Incorporate Azure Maps or ArcGIS shapefiles to overlay traffic congestion directly onto city road vector coordinates with heatmaps.
- **Predictive ML Integration**: Deploy a Python or Azure Machine Learning regression model to forecast congestion likelihood 60 minutes in advance based on weather and historical volume.

---

## 9. Deliverables Summary

1. `traffic_data.csv`: Validated simulated dataset with 767 rows and 8 columns.
2. `generate_data.py`: Academic Python data generation script.
3. `generate_data.js`: Deterministic Node.js generator.
4. `validate_data.js`: Automated dataset integrity validation script.
5. `dax_measures.dax`: Copy-paste DAX formulas for the Power BI data model.
6. `README.md`: Complete project documentation and implementation guide.
