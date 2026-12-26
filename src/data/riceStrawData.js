// src/data/riceStrawData.js
// Based on: Subgroup B - Carbon Emission Assessment & Subgroup A - Problem Validation

export const EMISSION_FACTORS = {
  // --- Open-field burning (IPCC 2006 Vol 4, Ch 2, Table 2.5) ---
  // Units: g/kg dry matter burned -> kg/tDM (1 g/kg = 1 kg/t)
  BURNING_CH4: 2.7,             // kg CH4 / tDM
  BURNING_N2O: 0.07,            // kg N2O / tDM
  BURNING_CO2_BIOGENIC: 1515,   // kg CO2 / tDM (reported separately, NOT added to CO2e)
  BURNING_CO: 92,               // kg CO / tDM
  BURNING_NOX: 2.5,             // kg NOx / tDM

  // --- GWP100 (IPCC AR6) ---
  GWP_CH4_NON_FOSSIL: 27.2,
  GWP_CH4_FOSSIL: 29.8,
  GWP_N2O: 273,

  // --- Transport ---
  DIESEL_FACTOR: 2.5184,        // kg CO2e / L diesel

  // --- Wet incorporation (IPCC 2019 Refinement, SE Asia) ---
  WET_INC: {
    EFc: 1.22,                  // kg CH4 / ha / day (continuously flooded baseline)
    CFOA_UNDER_30D: 1.00,       // Straw incorporated <30 days before cultivation
    CFOA_OVER_30D: 0.19,        // Straw incorporated >30 days before cultivation
    DEFAULT_CROP_DAYS: 120,     // Typical crop duration (days)
    DEFAULT_HA_PER_TONNE: 0.25, // Assumed 1 tDM spread over 0.25 ha (adjustable)
  },
};

// === VALORIZATION PATHWAYS (Subgroup B) ===
export const PATHWAYS = [
  {
    id: "biomass",
    name: "Biomass",
    processing: 80,   // kg CO2e/tDM (illustrative)
    avoided: 500,     // kg CO2e/tDM (displaced fossil electricity/heat)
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
  totalStrawTonnes: 100,        // Total dry matter (tDM)
  moisturePercent: 15,          // Moisture content (%)
  distanceKm: 20,               // One-way transport distance (km)
  baselineType: "open_burning", // "open_burning" | "wet_incorporation"
  collectionEmissions: 60,      // kg CO2e/tDM (Subgroup A: 60-165)
  fuelConsumption: 30,          // L/100km
  payloadTonnes: 8,             // Truck payload (tonnes)
  // Wet incorporation parameters (used when baselineType = "wet_incorporation")
  strawIncorporationDays: 15,   // Days before cultivation (<30 or >30)
  cropDurationDays: 120,        // Crop season duration (days)
  hectaresPerTonne: 0.25,       // Spread area per tonne of straw (ha)
};

// === REAL-WORLD FIELD DATA FROM SUBGROUP A ===
export const FIELD_DATA = {
  vietnam: {
    balingUsdPerT: 19,
    transport100kmUsdPerT: 24,
    combinedUsdPerT: 43,
    collectionEmissionsRange: [60, 165], // kg CO2e/t
    anGiang2026: {
      balerInvestmentVnd: 400_000_000,
      farmGatePriceVndPerBale: 27_000,
      collectionRateRange: [8, 22], // %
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

// === AI WORKFLOW SIMULATION RESULTS (Production) ===
export const AI_SIMULATION_RESULTS = {
  modelVersion: "v1.2.0-hackathon",
  confidence: 0.87,
  predictedMoisture: 14.5,
  recommendedPathway: "biochar",
  estimatedNetSaving: 560, // kg CO2e/tDM
  testCases: [
    { id: 1, input: "Dry straw 15% moisture", output: "Biochar", accuracy: "94%" },
    { id: 2, input: "Wet straw 35% moisture", output: "Compost", accuracy: "82%" },
    { id: 3, input: "Dry straw 10% moisture", output: "Biomass", accuracy: "89%" },
    { id: 4, input: "Dry straw 12% moisture", output: "Animal Feed", accuracy: "85%" },
  ],
  note: "Illustrative values — not verified for any specific country.",
};