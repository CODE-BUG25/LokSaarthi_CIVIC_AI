import pg from "pg";
const { Pool } = pg;

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const CITIES = [
  // Punjab (critical - Indo-Gangetic alluvial, over-exploited)
  { name: "Main Ward", city: "Amritsar", state: "Punjab", depth: 42.5, rate: 2.9, risk: "critical", aquifer: "Alluvial (Over-exploited)", sub: -19.2, rain: 620, impervious: 0.78, action: "Emergency water rationing + canal recharge", lat: 31.634, lng: 74.872 },
  { name: "Main Ward", city: "Jalandhar", state: "Punjab", depth: 38.1, rate: 2.6, risk: "critical", aquifer: "Alluvial (Over-exploited)", sub: -17.4, rain: 650, impervious: 0.74, action: "Drip irrigation mandate + aquifer recharge", lat: 31.326, lng: 75.576 },
  { name: "Main Ward", city: "Patiala", state: "Punjab", depth: 31.8, rate: 2.3, risk: "high", aquifer: "Alluvial", sub: -13.8, rain: 700, impervious: 0.66, action: "Canal water augmentation", lat: 30.340, lng: 76.386 },
  // Haryana
  { name: "Main Ward", city: "Gurugram", state: "Haryana", depth: 55.2, rate: 3.4, risk: "critical", aquifer: "Alluvial (Over-exploited)", sub: -22.1, rain: 610, impervious: 0.86, action: "RWH mandate + recycled water for industry", lat: 28.457, lng: 77.025 },
  { name: "Main Ward", city: "Faridabad", state: "Haryana", depth: 49.7, rate: 3.1, risk: "critical", aquifer: "Alluvial (Over-exploited)", sub: -20.8, rain: 600, impervious: 0.83, action: "Treated wastewater reuse", lat: 28.408, lng: 77.317 },
  { name: "Main Ward", city: "Rohtak", state: "Haryana", depth: 37.4, rate: 2.7, risk: "high", aquifer: "Alluvial", sub: -15.6, rain: 560, impervious: 0.64, action: "Community RWH ponds", lat: 28.894, lng: 76.578 },
  { name: "Main Ward", city: "Hisar", state: "Haryana", depth: 51.3, rate: 3.3, risk: "critical", aquifer: "Alluvial (Semi-arid)", sub: -18.9, rain: 450, impervious: 0.61, action: "Drip irrigation + deep-bore regulation", lat: 29.145, lng: 75.723 },
  // Uttar Pradesh
  { name: "Main Ward", city: "Agra", state: "Uttar Pradesh", depth: 28.6, rate: 1.9, risk: "high", aquifer: "Alluvial", sub: -11.2, rain: 750, impervious: 0.70, action: "Yamuna recharge project", lat: 27.176, lng: 78.008 },
  { name: "Main Ward", city: "Kanpur", state: "Uttar Pradesh", depth: 23.4, rate: 1.6, risk: "high", aquifer: "Alluvial", sub: -9.4, rain: 820, impervious: 0.72, action: "Industrial effluent treatment + RWH", lat: 26.449, lng: 80.331 },
  { name: "Main Ward", city: "Lucknow", state: "Uttar Pradesh", depth: 19.8, rate: 1.3, risk: "moderate", aquifer: "Alluvial (Deep)", sub: -7.1, rain: 900, impervious: 0.68, action: "Urban RWH policy enforcement", lat: 26.850, lng: 80.949 },
  { name: "Main Ward", city: "Varanasi", state: "Uttar Pradesh", depth: 15.2, rate: 0.9, risk: "moderate", aquifer: "Alluvial", sub: -5.3, rain: 1000, impervious: 0.62, action: "Ganga floodplain recharge zones", lat: 25.317, lng: 82.973 },
  { name: "Main Ward", city: "Noida", state: "Uttar Pradesh", depth: 45.6, rate: 2.8, risk: "critical", aquifer: "Alluvial (Over-exploited)", sub: -19.7, rain: 680, impervious: 0.81, action: "STW recycle mandate + bore regulation", lat: 28.535, lng: 77.391 },
  { name: "Main Ward", city: "Ghaziabad", state: "Uttar Pradesh", depth: 47.1, rate: 3.0, risk: "critical", aquifer: "Alluvial (Over-exploited)", sub: -20.3, rain: 675, impervious: 0.79, action: "Deep aquifer caps + piped supply expansion", lat: 28.669, lng: 77.453 },
  { name: "Main Ward", city: "Bareilly", state: "Uttar Pradesh", depth: 16.3, rate: 1.0, risk: "moderate", aquifer: "Alluvial", sub: -4.8, rain: 940, impervious: 0.58, action: "Canal rejuvenation", lat: 28.367, lng: 79.415 },
  // Rajasthan
  { name: "Main Ward", city: "Jaipur", state: "Rajasthan", depth: 63.8, rate: 3.8, risk: "critical", aquifer: "Alluvial/Hard Rock", sub: -14.2, rain: 550, impervious: 0.75, action: "Tanka revival + wastewater reuse", lat: 26.912, lng: 75.787 },
  { name: "Main Ward", city: "Jodhpur", state: "Rajasthan", depth: 78.4, rate: 4.2, risk: "critical", aquifer: "Hard Rock (Arid)", sub: -10.8, rain: 330, impervious: 0.67, action: "Desalination feasibility + Thar canal", lat: 26.294, lng: 73.034 },
  { name: "Main Ward", city: "Kota", state: "Rajasthan", depth: 41.2, rate: 2.6, risk: "high", aquifer: "Alluvial/Limestone", sub: -9.6, rain: 680, impervious: 0.62, action: "Chambal river augmentation", lat: 25.210, lng: 75.865 },
  { name: "Main Ward", city: "Bikaner", state: "Rajasthan", depth: 82.1, rate: 4.6, risk: "critical", aquifer: "Hard Rock (Arid)", sub: -8.3, rain: 280, impervious: 0.53, action: "IGNP canal-fed recharge", lat: 28.017, lng: 73.312 },
  { name: "Main Ward", city: "Ajmer", state: "Rajasthan", depth: 58.7, rate: 3.2, risk: "critical", aquifer: "Hard Rock (Granitic)", sub: -11.4, rain: 460, impervious: 0.65, action: "Johad (step-well) revival program", lat: 26.449, lng: 74.642 },
  // Delhi
  { name: "Main Ward", city: "New Delhi", state: "Delhi", depth: 52.4, rate: 3.5, risk: "critical", aquifer: "Alluvial (Over-exploited)", sub: -23.7, rain: 690, impervious: 0.89, action: "Yamuna rejuvenation + mandatory RWH", lat: 28.614, lng: 77.209 },
  // Gujarat
  { name: "Main Ward", city: "Ahmedabad", state: "Gujarat", depth: 34.6, rate: 2.2, risk: "high", aquifer: "Alluvial", sub: -13.1, rain: 700, impervious: 0.79, action: "Check dams + industrial water audit", lat: 23.022, lng: 72.571 },
  { name: "Main Ward", city: "Surat", state: "Gujarat", depth: 18.2, rate: 0.8, risk: "moderate", aquifer: "Alluvial (Coastal)", sub: -5.2, rain: 1170, impervious: 0.76, action: "Saltwater intrusion monitoring", lat: 21.170, lng: 72.831 },
  { name: "Main Ward", city: "Vadodara", state: "Gujarat", depth: 22.9, rate: 1.2, risk: "moderate", aquifer: "Alluvial", sub: -7.4, rain: 870, impervious: 0.71, action: "Vishwamitri river recharge", lat: 22.307, lng: 73.181 },
  { name: "Main Ward", city: "Rajkot", state: "Gujarat", depth: 41.5, rate: 2.8, risk: "high", aquifer: "Hard Rock/Alluvial", sub: -10.6, rain: 520, impervious: 0.69, action: "Rainwater harvesting mandate", lat: 22.303, lng: 70.802 },
  // Maharashtra
  { name: "Main Ward", city: "Pune", state: "Maharashtra", depth: 21.4, rate: 1.4, risk: "moderate", aquifer: "Basaltic (Deccan Trap)", sub: -8.6, rain: 1480, impervious: 0.74, action: "Watershed management + percolation tanks", lat: 18.520, lng: 73.856 },
  { name: "Main Ward", city: "Nagpur", state: "Maharashtra", depth: 18.7, rate: 1.1, risk: "moderate", aquifer: "Basaltic (Deccan Trap)", sub: -6.3, rain: 1070, impervious: 0.66, action: "Pench river recharge", lat: 21.145, lng: 79.088 },
  { name: "Main Ward", city: "Aurangabad", state: "Maharashtra", depth: 29.3, rate: 1.8, risk: "high", aquifer: "Basaltic (Fractured)", sub: -7.8, rain: 680, impervious: 0.62, action: "Jayakwadi dam seepage recharge", lat: 19.877, lng: 75.343 },
  { name: "Main Ward", city: "Solapur", state: "Maharashtra", depth: 35.1, rate: 2.4, risk: "high", aquifer: "Basaltic (Semi-arid)", sub: -8.9, rain: 560, impervious: 0.60, action: "Ujjani dam augmentation", lat: 17.687, lng: 75.900 },
  // Madhya Pradesh
  { name: "Main Ward", city: "Bhopal", state: "Madhya Pradesh", depth: 24.6, rate: 1.5, risk: "moderate", aquifer: "Basaltic/Alluvial", sub: -7.2, rain: 1120, impervious: 0.66, action: "Lake Bhopal restoration", lat: 23.259, lng: 77.412 },
  { name: "Main Ward", city: "Indore", state: "Madhya Pradesh", depth: 31.2, rate: 2.1, risk: "high", aquifer: "Alluvial/Hard Rock", sub: -9.8, rain: 890, impervious: 0.73, action: "Khan river revival", lat: 22.719, lng: 75.857 },
  { name: "Main Ward", city: "Gwalior", state: "Madhya Pradesh", depth: 26.8, rate: 1.7, risk: "moderate", aquifer: "Hard Rock (Vindhyan)", sub: -6.4, rain: 810, impervious: 0.61, action: "Chambal floodwater harvesting", lat: 26.218, lng: 78.183 },
  { name: "Main Ward", city: "Jabalpur", state: "Madhya Pradesh", depth: 19.6, rate: 1.1, risk: "moderate", aquifer: "Crystalline (Gondwana)", sub: -5.7, rain: 1200, impervious: 0.60, action: "Narmada river recharge", lat: 23.181, lng: 79.986 },
  // Karnataka
  { name: "Main Ward", city: "Bengaluru", state: "Karnataka", depth: 28.4, rate: 1.9, risk: "high", aquifer: "Crystalline (Gneiss)", sub: -11.3, rain: 860, impervious: 0.81, action: "Lake rejuvenation + bore regulation", lat: 12.971, lng: 77.594 },
  { name: "Main Ward", city: "Mysuru", state: "Karnataka", depth: 14.7, rate: 0.7, risk: "low", aquifer: "Crystalline (Gneiss)", sub: -4.1, rain: 760, impervious: 0.58, action: "Landscape water conservation", lat: 12.295, lng: 76.643 },
  { name: "Main Ward", city: "Hubli", state: "Karnataka", depth: 22.1, rate: 1.3, risk: "moderate", aquifer: "Basaltic/Crystalline", sub: -6.8, rain: 680, impervious: 0.60, action: "Tungabhadra canal augmentation", lat: 15.362, lng: 75.124 },
  // Tamil Nadu
  { name: "Main Ward", city: "Chennai", state: "Tamil Nadu", depth: 38.6, rate: 2.3, risk: "high", aquifer: "Crystalline/Coastal Alluvial", sub: -12.4, rain: 1400, impervious: 0.82, action: "Seawater desalination + RWH mandate", lat: 13.082, lng: 80.270 },
  { name: "Main Ward", city: "Coimbatore", state: "Tamil Nadu", depth: 19.8, rate: 1.2, risk: "moderate", aquifer: "Alluvial (Noyyal basin)", sub: -7.3, rain: 680, impervious: 0.66, action: "Check dam network expansion", lat: 11.016, lng: 76.955 },
  { name: "Main Ward", city: "Madurai", state: "Tamil Nadu", depth: 24.3, rate: 1.5, risk: "moderate", aquifer: "Crystalline (Hard Rock)", sub: -5.9, rain: 820, impervious: 0.63, action: "Tank restoration + drip irrigation", lat: 9.919, lng: 78.119 },
  { name: "Main Ward", city: "Salem", state: "Tamil Nadu", depth: 17.6, rate: 0.9, risk: "moderate", aquifer: "Crystalline", sub: -4.7, rain: 940, impervious: 0.58, action: "Mettur reservoir augmentation", lat: 11.664, lng: 78.145 },
  // Telangana
  { name: "Main Ward", city: "Hyderabad", state: "Telangana", depth: 32.4, rate: 2.0, risk: "high", aquifer: "Crystalline (Granite)", sub: -9.7, rain: 780, impervious: 0.78, action: "Mission Kakatiya tanks revival", lat: 17.385, lng: 78.487 },
  { name: "Main Ward", city: "Warangal", state: "Telangana", depth: 19.1, rate: 1.1, risk: "moderate", aquifer: "Crystalline", sub: -5.2, rain: 900, impervious: 0.59, action: "Bhadrakali lake restoration", lat: 17.977, lng: 79.595 },
  // Andhra Pradesh
  { name: "Main Ward", city: "Visakhapatnam", state: "Andhra Pradesh", depth: 16.8, rate: 0.8, risk: "moderate", aquifer: "Crystalline (Coastal)", sub: -5.8, rain: 1050, impervious: 0.67, action: "Coastal aquifer saltwater barrier", lat: 17.686, lng: 83.218 },
  { name: "Main Ward", city: "Vijayawada", state: "Andhra Pradesh", depth: 12.4, rate: 0.6, risk: "low", aquifer: "Alluvial (Krishna Delta)", sub: -3.9, rain: 930, impervious: 0.63, action: "Krishna river recharge", lat: 16.506, lng: 80.648 },
  // Kerala
  { name: "Main Ward", city: "Thiruvananthapuram", state: "Kerala", depth: 8.3, rate: 0.3, risk: "low", aquifer: "Laterite/Crystalline", sub: -2.1, rain: 1750, impervious: 0.64, action: "Managed aquifer recharge", lat: 8.524, lng: 76.936 },
  { name: "Main Ward", city: "Kochi", state: "Kerala", depth: 6.7, rate: 0.2, risk: "low", aquifer: "Coastal Alluvial", sub: -1.8, rain: 3060, impervious: 0.71, action: "Saltwater intrusion monitoring", lat: 9.931, lng: 76.267 },
  { name: "Main Ward", city: "Kozhikode", state: "Kerala", depth: 7.2, rate: 0.3, risk: "low", aquifer: "Laterite", sub: -2.3, rain: 2860, impervious: 0.62, action: "River bank infiltration", lat: 11.258, lng: 75.781 },
  // Bihar
  { name: "Main Ward", city: "Patna", state: "Bihar", depth: 14.6, rate: 0.8, risk: "moderate", aquifer: "Alluvial (Deep)", sub: -4.6, rain: 1100, impervious: 0.67, action: "Ganga recharge zone conservation", lat: 25.594, lng: 85.137 },
  { name: "Main Ward", city: "Gaya", state: "Bihar", depth: 18.2, rate: 1.1, risk: "moderate", aquifer: "Crystalline/Alluvial", sub: -5.4, rain: 1000, impervious: 0.58, action: "Falgu river restoration", lat: 24.796, lng: 85.011 },
  // West Bengal
  { name: "Main Ward", city: "Kolkata", state: "West Bengal", depth: 11.8, rate: 0.7, risk: "moderate", aquifer: "Alluvial (Deep)", sub: -6.2, rain: 1580, impervious: 0.79, action: "East Kolkata Wetlands protection", lat: 22.572, lng: 88.364 },
  { name: "Main Ward", city: "Siliguri", state: "West Bengal", depth: 7.4, rate: 0.3, risk: "low", aquifer: "Alluvial (Terai)", sub: -2.4, rain: 2880, impervious: 0.56, action: "Terai aquifer monitoring", lat: 26.717, lng: 88.428 },
  // Odisha
  { name: "Main Ward", city: "Bhubaneswar", state: "Odisha", depth: 13.2, rate: 0.6, risk: "low", aquifer: "Crystalline/Laterite", sub: -3.8, rain: 1440, impervious: 0.62, action: "Urban lake restoration", lat: 20.296, lng: 85.824 },
  // Assam
  { name: "Main Ward", city: "Guwahati", state: "Assam", depth: 9.1, rate: 0.4, risk: "low", aquifer: "Alluvial (Brahmaputra)", sub: -2.9, rain: 1640, impervious: 0.58, action: "Brahmaputra floodplain conservation", lat: 26.144, lng: 91.736 },
  // Jharkhand
  { name: "Main Ward", city: "Ranchi", state: "Jharkhand", depth: 21.4, rate: 1.3, risk: "moderate", aquifer: "Crystalline (Chhotanagpur)", sub: -5.6, rain: 1370, impervious: 0.60, action: "Har Ghar Nal Jal initiative", lat: 23.344, lng: 85.309 },
  // Chhattisgarh
  { name: "Main Ward", city: "Raipur", state: "Chhattisgarh", depth: 16.8, rate: 0.9, risk: "moderate", aquifer: "Alluvial/Gondwana", sub: -4.9, rain: 1300, impervious: 0.61, action: "Kharif paddy shift + check dams", lat: 21.250, lng: 81.629 },
  // Himachal Pradesh
  { name: "Main Ward", city: "Shimla", state: "Himachal Pradesh", depth: 10.2, rate: 0.4, risk: "low", aquifer: "Crystalline (Himalayan)", sub: -2.6, rain: 1570, impervious: 0.54, action: "Spring revival program", lat: 31.104, lng: 77.167 },
  // Uttarakhand
  { name: "Main Ward", city: "Dehradun", state: "Uttarakhand", depth: 13.6, rate: 0.7, risk: "moderate", aquifer: "Alluvial (Doon Valley)", sub: -4.2, rain: 2080, impervious: 0.63, action: "Rispana river restoration", lat: 30.316, lng: 78.032 },
  { name: "Main Ward", city: "Haridwar", state: "Uttarakhand", depth: 11.4, rate: 0.5, risk: "low", aquifer: "Alluvial (Ganga)", sub: -3.1, rain: 1720, impervious: 0.57, action: "Ganga floodplain protection", lat: 29.945, lng: 78.163 },
  // Chandigarh
  { name: "Main Ward", city: "Chandigarh", state: "Chandigarh", depth: 36.8, rate: 2.4, risk: "critical", aquifer: "Alluvial (Over-exploited)", sub: -16.2, rain: 660, impervious: 0.77, action: "Mandatory rainwater harvesting", lat: 30.733, lng: 76.779 },
  // Manipur
  { name: "Main Ward", city: "Imphal", state: "Manipur", depth: 6.4, rate: 0.2, risk: "low", aquifer: "Alluvial (Valley)", sub: -1.6, rain: 1420, impervious: 0.52, action: "Loktak lake conservation", lat: 24.817, lng: 93.944 },
];

function getEstimatedDayZero(depth, rate) {
  if (rate <= 0) return "2100+";
  const yearsLeft = Math.max(0, (100 - depth) / rate);
  const year = Math.round(2025 + yearsLeft);
  return year >= 2100 ? "2100+" : String(year);
}

async function seed() {
  const client = await pool.connect();
  try {
    console.log("Checking existing cities...");
    const existing = await client.query("SELECT DISTINCT city FROM wards");
    const existingCities = new Set(existing.rows.map(r => r.city));
    
    const newCities = CITIES.filter(c => !existingCities.has(c.city));
    console.log(`Found ${existingCities.size} existing cities, adding ${newCities.length} new cities...`);
    
    for (const city of newCities) {
      const insertWard = await client.query(
        `INSERT INTO wards (name, city, state, current_depth, depletion_rate, risk_level, aquifer_type, subsidence_rate_mm_per_year, rainfall_mm_per_year, impervious_fraction, recommended_action, estimated_day_zero, lat, lng)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING id`,
        [city.name, city.city, city.state, city.depth, city.rate, city.risk, city.aquifer,
         city.sub, city.rain, city.impervious, city.action, getEstimatedDayZero(city.depth, city.rate), city.lat, city.lng]
      );
      const wardId = insertWard.rows[0].id;
      
      // Insert quarterly readings for 2020-2024
      let depth = city.depth - city.rate * 5;
      for (let year = 2020; year <= 2024; year++) {
        for (let quarter = 0; quarter < 4; quarter++) {
          const month = quarter * 3 + 1;
          depth += city.rate / 4 + (Math.random() - 0.5) * 0.3;
          await client.query(
            `INSERT INTO groundwater_readings (ward_id, date, depth_meters, well_id, quality_status)
             VALUES ($1,$2,$3,$4,$5)`,
            [wardId, `${year}-${String(month).padStart(2,"0")}-01`, Math.round(depth * 10) / 10,
             `${city.city.toLowerCase().replace(/\s/g,"-")}-mw-01`, "Good"]
          );
        }
      }
      
      // Insert predictions
      let futureDepth = city.depth;
      for (let i = 1; i <= 8; i++) {
        futureDepth += (city.rate / 4) * (1 + (Math.random() - 0.4) * 0.15);
        const futureYear = 2025 + Math.floor((i - 1) / 4);
        const futureMonth = ((i - 1) % 4) * 3 + 1;
        await client.query(
          `INSERT INTO groundwater_predictions (ward_id, prediction_date, predicted_depth, confidence_interval, model_version)
           VALUES ($1,$2,$3,$4,$5)`,
          [wardId, `${futureYear}-${String(futureMonth).padStart(2,"0")}-01`,
           Math.round(futureDepth * 10) / 10, 0.88 - i * 0.02, "ConvLSTM-v2.3"]
        );
      }
      process.stdout.write(".");
    }
    
    console.log(`\nDone! Added ${newCities.length} new cities with readings and predictions.`);
    
    const total = await client.query("SELECT COUNT(DISTINCT city) FROM wards");
    console.log(`Total cities in DB: ${total.rows[0].count}`);
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch(err => { console.error(err); process.exit(1); });
