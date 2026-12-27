// src/utils/carbonCalc.js
import { EMISSION_FACTORS, PATHWAYS } from "../data/riceStrawData.js";

const {
  BURNING_CH4,
  BURNING_N2O,
  GWP_CH4_NON_FOSSIL,
  GWP_N2O,
  DIESEL_FACTOR,
  WET_INC,
} = EMISSION_FACTORS;

/**
 * 1. Open-field burning emissions (IPCC 2006 + AR6 GWP100)
 * Formula: (2.7 × 27.2) + (0.07 × 273) = 92.55 kg CO2e/tonne DM
 * Note: Biogenic CO2 (1515 kg/tonne DM) is reported separately and NOT added to CO2e.
 * @returns {number} kg CO2e per tonne DM
 */
export function calcBurningEmissions() {
  return BURNING_CH4 * GWP_CH4_NON_FOSSIL + BURNING_N2O * GWP_N2O;
}

/**
 * 2. Wet incorporation emissions (IPCC 2019 Refinement, simplified)
 * Uses: SFo = (1 + ROA × CFOA)^0.59
 *       EF_i = EFc × SFw × SFp × SFo
 * Simplified assumption: SFw = 1, SFp = 1, ROA = 1.
 * @param {object} params - assessment input parameters
 * @returns {number} kg CO2e per tonne DM
 */
export function calcWetIncorporationEmissions(params = {}) {
  const {
    strawIncorporationDays = 15,
    cropDurationDays = WET_INC.DEFAULT_CROP_DAYS,
    hectaresPerTonne = WET_INC.DEFAULT_HA_PER_TONNE,
  } = params;

  const cfoa =
    strawIncorporationDays <= 30
      ? WET_INC.CFOA_UNDER_30D
      : WET_INC.CFOA_OVER_30D;

  // ROA = 1 (assume all straw is incorporated)
  const ROA = 1;
  const SFo = Math.pow(1 + ROA * cfoa, 0.59);

  // Adjusted daily CH4 emission factor (kg CH4 / ha / day)
  const EF_i = WET_INC.EFc * 1 * 1 * SFo;

  // Total CH4 per hectare over the crop duration
  const ch4PerHa = EF_i * cropDurationDays; // kg CH4/ha

  // Convert to per tonne DM
  const ch4PerTonne = ch4PerHa * hectaresPerTonne; // kg CH4/tonne DM

  // Convert to CO2e
  return ch4PerTonne * GWP_CH4_NON_FOSSIL;
}

/**
 * 3. Transport emissions (round trip) — kg CO2e per tonne DM
 * Formula: 2 × distance × (fuel/100) × DIESEL_FACTOR / payload
 * @param {number} distanceKm - one-way distance (km)
 * @param {number} fuelPer100km - fuel consumption (L/100km)
 * @param {number} payloadTonnes - truck payload (tonne DM)
 * @returns {number} kg CO2e/tonne DM
 */
export function calcTransportEmissions(distanceKm, fuelPer100km, payloadTonnes) {
  const safePayload = Math.max(0.1, payloadTonnes);
  return (2 * distanceKm * (fuelPer100km / 100) * DIESEL_FACTOR) / safePayload;
}

/**
 * 4. Total emissions for one pathway
 * @param {object} params - assessment input parameters
 * @param {object} pathway - { processing, avoided, ... }
 * @returns {{transport:number, collection:number, processing:number, totalEmissions:number}}
 */
export function calcPathwayEmissions(params, pathway) {
  const transport = calcTransportEmissions(
    params.distanceKm,
    params.fuelConsumption,
    params.payloadTonnes
  );
  const collection = params.collectionEmissions || 0;
  const processing = pathway.processing;
  const totalEmissions = collection + transport + processing;

  return { transport, collection, processing, totalEmissions };
}

/**
 * 5. Net CO2e Savings vs. selected baseline
 * Formula: Net saving = Baseline + Avoided - Total Emissions
 * @param {object} params - assessment input parameters
 * @param {object} pathway - valorization pathway
 * @param {number|null} baselineEmissions - optional override
 * @returns {{saving:number, baseline:number, totalEmissions:number}}
 */
export function calcNetSaving(params, pathway, baselineEmissions = null) {
  const baseline =
    baselineEmissions !== null
      ? baselineEmissions
      : params.baselineType === "wet_incorporation"
      ? calcWetIncorporationEmissions(params)
      : calcBurningEmissions();

  const { totalEmissions } = calcPathwayEmissions(params, pathway);
  const saving = baseline + pathway.avoided - totalEmissions;

  return { saving, baseline, totalEmissions };
}

/**
 * 6. Dmax — maximum feasible transport distance (Net Saving = 0)
 * Solves for distance where:
 * baseline + avoided - (collection + processing + transport) = 0
 * @param {object} params - assessment input parameters
 * @param {object} pathway - best pathway
 * @param {number|null} baselineEmissions - optional override
 * @returns {number} km
 */
export function calcDmax(params, pathway, baselineEmissions = null) {
  const baseline =
    baselineEmissions !== null
      ? baselineEmissions
      : params.baselineType === "wet_incorporation"
      ? calcWetIncorporationEmissions(params)
      : calcBurningEmissions();

  const collection = params.collectionEmissions || 0;
  const processing = pathway.processing;
  const maxTransport = baseline + pathway.avoided - collection - processing;

  if (maxTransport <= 0) return 0;

  const fuel = params.fuelConsumption / 100;
  const payload = Math.max(0.1, params.payloadTonnes);
  const dmax = (maxTransport * payload) / (2 * fuel * DIESEL_FACTOR);

  return Math.max(0, dmax);
}

/**
 * 7. Recommend the best pathway (highest Net CO2e Saving)
 * @param {object} params - assessment input parameters
 * @returns {object} pathway with highest net saving
 */
export function suggestBestPathway(params) {
  const baseline =
    params.baselineType === "wet_incorporation"
      ? calcWetIncorporationEmissions(params)
      : calcBurningEmissions();

  const results = PATHWAYS.map((pathway) => {
    const { saving, totalEmissions } = calcNetSaving(params, pathway, baseline);
    return { ...pathway, saving, totalEmissions };
  });

  results.sort((a, b) => b.saving - a.saving);
  return results[0];
}

/**
 * 8. Calculate all scenarios for tables and charts
 * @param {object} params - assessment input parameters
 * @returns {Array} list of scenarios with transport, collection, processing,
 * saving, and totalSavingTonnes (in tonne CO2e)
 */
export function calcAllScenarios(params) {
  const baseline =
    params.baselineType === "wet_incorporation"
      ? calcWetIncorporationEmissions(params)
      : calcBurningEmissions();

  return PATHWAYS.map((pathway) => {
    const { saving, totalEmissions, transport, collection, processing } =
      calcNetSaving(params, pathway, baseline);

    return {
      ...pathway,
      transport,
      collection,
      processing,
      totalEmissions,
      saving,
      // saving is kg CO2e/tonne DM; totalStrawTonnes is tonne DM
      // => total saving in kg CO2e, divided by 1000 to get tonne CO2e
      totalSavingTonnes: (saving * params.totalStrawTonnes) / 1000,
    };
  });
}