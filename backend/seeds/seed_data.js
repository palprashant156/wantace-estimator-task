const fs = require('fs');

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> } 
 */
exports.seed = async function(knex) {
  // Only seed if config is completely empty (prevent wiping data on server restart)
  const existingConfig = await knex('config').first();
  if (existingConfig) {
    console.log('Database already seeded, skipping seed script.');
    return;
  }

  await knex('leads').del();
  await knex('config').del();

  const configData = {
    "config_version": 3,
    "business": { "name": "Northline Roofing & Exteriors", "region": "Columbus, OH", "currency": "USD" },
    "questions": [
      { "key": "roof_area", "label": "Roughly how big is your roof?", "type": "number",
        "unit": "sq ft", "required": true, "min": 300, "max": 12000, "active": true },
      { "key": "material", "label": "What material do you want?", "type": "select",
        "required": true, "active": true, "options": [
          { "value": "asphalt_3tab", "label": "Asphalt shingle - 3-tab", "rate_per_sqft": 4.25 },
          { "value": "asphalt_arch", "label": "Asphalt shingle - architectural", "rate_per_sqft": 5.90 },
          { "value": "metal_standing", "label": "Standing seam metal", "rate_per_sqft": 12.40 },
          { "value": "cedar_shake", "label": "Cedar shake", "rate_per_sqft": 11.10 } ] },
      { "key": "pitch", "label": "How steep is the roof?", "type": "select",
        "required": true, "active": true, "options": [
          { "value": "low", "label": "Low - you could walk on it", "multiplier": 1.0 },
          { "value": "medium", "label": "Medium", "multiplier": 1.12 },
          { "value": "steep", "label": "Steep - not walkable", "multiplier": 1.30 } ] },
      { "key": "layers", "label": "How many layers of old roofing are on there now?", "type": "select",
        "required": true, "active": true, "options": [
          { "value": "0", "label": "None - new build", "tear_off_per_sqft": 0 },
          { "value": "1", "label": "One layer", "tear_off_per_sqft": 1.15 },
          { "value": "2", "label": "Two or more layers", "tear_off_per_sqft": 2.05 } ] },
      { "key": "stories", "label": "How many stories is the house?", "type": "select",
        "required": true, "active": true, "options": [
          { "value": "1", "label": "Single storey", "multiplier": 1.0 },
          { "value": "2", "label": "Two storeys", "multiplier": 1.08 },
          { "value": "3", "label": "Three or more", "multiplier": 1.18 } ] }
    ],
    "modifiers": { "waste_factor": 0.10, "permit_flat_fee": 350, "range_spread_pct": 12 }
  };

  await knex('config').insert([
    { version: 1, data: JSON.stringify({ ...configData, config_version: 1 }), active: false },
    { version: 2, data: JSON.stringify({ ...configData, config_version: 2 }), active: false },
    { version: 3, data: JSON.stringify(configData), active: true }
  ]);

  const leadsData = [
    { id: "ld_1041", captured_at: "2026-06-02T14:20:11Z", config_version: 3,
      name: "Ana Ruiz", phone: "+1-614-555-0148", email: "aruiz@example.com",
      answers: JSON.stringify({ roof_area: 2100, material: "asphalt_arch", pitch: "medium", layers: "1", stories: "2" }),
      estimate_low: 21480, estimate_high: 27260 },
    { id: "ld_0917", captured_at: "2026-03-18T09:02:44Z", config_version: 1,
      name: "Bill Tanner", phone: "+1-614-555-0192", email: "btanner@example.com",
      answers: JSON.stringify({ roof_area: 1450, material: "slate_natural", pitch: "steep", chimney_count: 2, gutter_replace: "yes" }),
      estimate_low: 38900, estimate_high: 44100 },
    { id: "ld_1102", captured_at: "2026-07-11T18:47:03Z", config_version: 3,
      name: "Priya Nair", phone: "+1-614-555-0177", email: "pnair@example.com",
      answers: JSON.stringify({ roof_area: 900, material: "metal_standing", pitch: "low", layers: "0", stories: "1" }),
      estimate_low: 12240, estimate_high: 15530 }
  ];

  await knex('leads').insert(leadsData);
};
