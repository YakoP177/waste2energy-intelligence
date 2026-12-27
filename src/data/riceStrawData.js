// src/data/riceStrawData.js
// Based on: Subgroup B - Carbon Emission Assessment & Subgroup A - Problem Validation

export const EMISSION_FACTORS = {
  // --- Open-field burning (IPCC 2006 Vol 4, Ch 2, Table 2.5) ---
  BURNING_CH4: 2.7,             // kg CH4 / tonne DM
  BURNING_N2O: 0.07,            // kg N2O / tonne DM
  BURNING_CO2_BIOGENIC: 1515,   // kg CO2 / tonne DM (reported separately)
  BURNING_CO: 92,               // kg CO / tonne DM
  BURNING_NOX: 2.5,             // kg NOx / tonne DM

  // --- GWP100 (IPCC AR6) ---
  GWP_CH4_NON_FOSSIL: 27.2,
  GWP_CH4_FOSSIL: 29.8,
  GWP_N2O: 273,

  // --- Transport ---
  DIESEL_FACTOR: 2.5184,        // kg CO2e / L diesel

  // --- Wet incorporation (IPCC 2019 Refinement, SE Asia) ---
  WET_INC: {
    EFc: 1.22,
    CFOA_UNDER_30D: 1.00,
    CFOA_OVER_30D: 0.19,
    DEFAULT_CROP_DAYS: 120,
    DEFAULT_HA_PER_TONNE: 0.25,
  },
};

// === VALORIZATION PATHWAYS ===
export const PATHWAYS = [
  {
    id: "biomass",
    name: "Biomass",
    processing: 80,
    avoided: 500,
    description: "Combustion for heat/power, displacing fossil fuels",
    color: "blue",
  },
  {
    id: "biochar",
    name: "Biochar",
    processing: 150,
    avoided: 600,
    description: "Pyrolysis into biochar for soil amendment and carbon storage",
    color: "green",
  },
  {
    id: "compost",
    name: "Compost",
    processing: 120,
    avoided: 100,
    description: "Aerobic composting, displacing mineral fertilizer",
    color: "orange",
  },
  {
    id: "animal_feed",
    name: "Animal Feed",
    processing: 90,
    avoided: 250,
    description: "Processing into livestock feed, displacing conventional feed",
    color: "purple",
  },
];

// === DEFAULT ASSESSMENT INPUTS ===
export const INITIAL_ASSESSMENT = {
  totalStrawTonnes: 100,
  moisturePercent: 15,
  distanceKm: 20,
  baselineType: "open_burning",
  collectionEmissions: 60,
  fuelConsumption: 30,
  payloadTonnes: 8,
  strawIncorporationDays: 15,
  cropDurationDays: 120,
  hectaresPerTonne: 0.25,
};

// === REAL-WORLD FIELD DATA FROM SUBGROUP A ===
export const FIELD_DATA = {
  vietnam: {
    balingUsdPerT: 19,
    transport100kmUsdPerT: 24,
    combinedUsdPerT: 43,
    collectionEmissionsRange: [60, 165],
    anGiang2026: {
      balerInvestmentVnd: 400_000_000,
      farmGatePriceVndPerBale: 27_000,
      collectionRateRange: [8, 22],
      openBurningPercent: 26.3,
    },
    mekongDeltaSeasonal: [
      { season: "Winter–Spring 2023–24", burning: 54, collection: 39, incorporation: 7 },
      { season: "Summer–Autumn 2024", burning: 41, collection: 25, incorporation: 34 },
    ],
  },
  thailand: {
    baledProductionCostThbPerBale: 22.35,
    baledSellingPriceThbPerBale: 27.63,
    marginThbPerBale: 5.28,
    transport25km: {
      balesThbPerT: 279,
      pelletsThbPerT: 100,
      ratioBalesVsPellets: 2.79,
    },
  },
  southKorea: {
    dryWeightPerBaleKg: 150,
    collectionExclRoadKrwPerBale: 30_645,
    najuInclRoadKrwPerBale: 42_759,
    goheungInclRoadKrwPerBale: 42_427,
    transportCostIncreasePercent: "38–40%",
  },
};

// === AI WORKFLOW SIMULATION RESULTS ===
export const AI_SIMULATION_RESULTS = {
  modelVersion: "v1.2.0-hackathon",
  confidence: 0.87,
  predictedMoisture: 14.5,
  recommendedPathway: "biochar",
  estimatedNetSaving: 560,
  testCases: [
    { id: 1, input: "Dry straw 15% moisture", output: "Biochar", accuracy: "94%" },
    { id: 2, input: "Wet straw 35% moisture", output: "Compost", accuracy: "82%" },
    { id: 3, input: "Dry straw 10% moisture", output: "Biomass", accuracy: "89%" },
    { id: 4, input: "Dry straw 12% moisture", output: "Animal Feed", accuracy: "85%" },
  ],
  note: "Illustrative values — not verified for any specific country.",
};

// === MULTI-COUNTRY GEOGRAPHIC DATA ===
export const COUNTRY_DATA = {
  vietnam: {
    label: "Vietnam",
    region: "Ho Chi Minh City & Mekong Delta",
    center: [10.77, 106.67],
    zoom: 11,
    wasteSources: [
      { id: "D1", name: "District 1", wasteTons: 32, position: [10.7769, 106.7009] },
      { id: "D7", name: "District 7", wasteTons: 24.5, position: [10.7376, 106.7218] },
      { id: "TD", name: "Thu Duc City", wasteTons: 41, position: [10.8231, 106.6297] },
      { id: "D5", name: "District 5", wasteTons: 18, position: [10.754, 106.663] },
    ],
    candidates: [
      { id: "A", name: "Option A", position: [10.7, 106.65] },
      { id: "B", name: "Option B", position: [10.78, 106.68] },
      { id: "C", name: "Option C", position: [10.74, 106.61] },
    ],
    trucks: [
      {
        id: "HCM-01",
        city: "District 1",
        destination: "Sample incineration plant",
        waste: "Rice straw bales",
        weight: 3200,
        distanceKm: 18,
        speedKmh: 30,
        status: "In transit",
        position: [10.7769, 106.7009],
      },
      {
        id: "HCM-02",
        city: "District 7",
        destination: "Sample incineration plant",
        waste: "Rice straw pellets",
        weight: 2450,
        distanceKm: 11,
        speedKmh: 25,
        status: "In transit",
        position: [10.7376, 106.7218],
      },
      {
        id: "HCM-03",
        city: "Thu Duc City",
        destination: "Sample incineration plant",
        waste: "Mixed straw",
        weight: 4100,
        distanceKm: 27,
        speedKmh: 35,
        status: "In transit",
        position: [10.8231, 106.6297],
      },
      {
        id: "HCM-04",
        city: "District 5",
        destination: "Sample incineration plant",
        waste: "Recyclable straw",
        weight: 1800,
        distanceKm: 0,
        speedKmh: 25,
        status: "Arrived",
        position: [10.754, 106.663],
      },
    ],
    facilityPosition: [10.7, 106.65],
  },
  thailand: {
    label: "Thailand",
    region: "Nakhon Sawan Province",
    center: [15.7047, 100.1372],
    zoom: 10,
    wasteSources: [
      { id: "NS1", name: "Mueang Nakhon Sawan", wasteTons: 28, position: [15.7047, 100.1372] },
      { id: "NS2", name: "Chum Saeng", wasteTons: 19, position: [15.8789, 100.2847] },
      { id: "NS3", name: "Banphot Phisai", wasteTons: 22, position: [15.9356, 100.1469] },
      { id: "NS4", name: "Krok Phra", wasteTons: 14, position: [15.75, 100.1] },
    ],
    candidates: [
      { id: "A", name: "Option A", position: [15.68, 100.12] },
      { id: "B", name: "Option B", position: [15.74, 100.15] },
      { id: "C", name: "Option C", position: [15.72, 100.09] },
    ],
    trucks: [
      {
        id: "TH-01",
        city: "Mueang Nakhon Sawan",
        destination: "Nakhon Sawan power plant",
        waste: "Rice straw bales",
        weight: 2800,
        distanceKm: 22,
        speedKmh: 32,
        status: "In transit",
        position: [15.7047, 100.1372],
      },
      {
        id: "TH-02",
        city: "Chum Saeng",
        destination: "Nakhon Sawan power plant",
        waste: "Rice straw pellets",
        weight: 3500,
        distanceKm: 15,
        speedKmh: 28,
        status: "In transit",
        position: [15.8789, 100.2847],
      },
      {
        id: "TH-03",
        city: "Banphot Phisai",
        destination: "Nakhon Sawan power plant",
        waste: "Mixed straw",
        weight: 3100,
        distanceKm: 30,
        speedKmh: 30,
        status: "In transit",
        position: [15.9356, 100.1469],
      },
      {
        id: "TH-04",
        city: "Krok Phra",
        destination: "Nakhon Sawan power plant",
        waste: "Rice straw bales",
        weight: 1500,
        distanceKm: 0,
        speedKmh: 25,
        status: "Arrived",
        position: [15.75, 100.1],
      },
    ],
    facilityPosition: [15.68, 100.12],
  },
  southkorea: {
    label: "South Korea",
    region: "Naju & Goheung",
    center: [34.95, 126.95],
    zoom: 10,
    wasteSources: [
      { id: "NJ1", name: "Naju", wasteTons: 26, position: [35.0156, 126.7108] },
      { id: "NJ2", name: "Naju South", wasteTons: 18, position: [34.95, 126.7] },
      { id: "GH1", name: "Goheung", wasteTons: 31, position: [34.613, 127.275] },
      { id: "GH2", name: "Goheung East", wasteTons: 22, position: [34.63, 127.35] },
    ],
    candidates: [
      { id: "A", name: "Option A", position: [34.95, 126.9] },
      { id: "B", name: "Option B", position: [34.85, 127.05] },
      { id: "C", name: "Option C", position: [34.75, 127.15] },
    ],
    trucks: [
      {
        id: "KR-01",
        city: "Naju",
        destination: "Naju biomass plant",
        waste: "Rice straw bales",
        weight: 3400,
        distanceKm: 20,
        speedKmh: 35,
        status: "In transit",
        position: [35.0156, 126.7108],
      },
      {
        id: "KR-02",
        city: "Naju South",
        destination: "Naju biomass plant",
        waste: "Rice straw pellets",
        weight: 2600,
        distanceKm: 14,
        speedKmh: 30,
        status: "In transit",
        position: [34.95, 126.7],
      },
      {
        id: "KR-03",
        city: "Goheung",
        destination: "Naju biomass plant",
        waste: "Mixed straw",
        weight: 3900,
        distanceKm: 32,
        speedKmh: 38,
        status: "In transit",
        position: [34.613, 127.275],
      },
      {
        id: "KR-04",
        city: "Goheung East",
        destination: "Naju biomass plant",
        waste: "Rice straw bales",
        weight: 1900,
        distanceKm: 0,
        speedKmh: 28,
        status: "Arrived",
        position: [34.63, 127.35],
      },
    ],
    facilityPosition: [34.95, 126.9],
  },
};