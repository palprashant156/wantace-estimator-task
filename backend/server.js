const express = require('express');
const cors = require('cors');
const environment = process.env.NODE_ENV || 'development';
const knexConfig = require('./knexfile')[environment];
const knex = require('knex')(knexConfig);
const crypto = require('crypto');

const app = express();
app.use(cors());
app.use(express.json());

// --- Utilities ---
const getActiveConfig = async () => {
  const row = await knex('config').where('active', true).first();
  if (!row) throw new Error('No active config found');
  let data = row.data;
  if (typeof data === 'string') data = JSON.parse(data);
  return { version: row.version, data };
};

// --- Public API ---

app.get('/api/config/active', async (req, res) => {
  try {
    const { version, data } = await getActiveConfig();
    
    // Strip out rates and multipliers for the public endpoint
    const publicQuestions = data.questions.filter(q => q.active).map(q => {
      const publicQ = { ...q };
      if (publicQ.options) {
        publicQ.options = publicQ.options.map(opt => ({
          value: opt.value,
          label: opt.label
        }));
      }
      return publicQ;
    });

    res.json({
      config_version: version,
      business: data.business,
      questions: publicQuestions
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/estimator/calculate', async (req, res) => {
  try {
    const { contact, answers } = req.body;
    const { version, data } = await getActiveConfig();

    // -- Calculation Logic --
    // We expect certain keys like 'roof_area', 'material', 'pitch', 'layers', 'stories' based on current config,
    // but the system should be generic. For this task, we will look up the specific selected option
    // and apply its rate or multiplier.
    
    let baseRateSum = 0;
    let multiplierProduct = 1;
    let area = answers['roof_area'] ? Number(answers['roof_area']) : 0;

    data.questions.forEach(q => {
      if (!q.active) return;
      
      if (q.type === 'select' && answers[q.key]) {
        const selectedOpt = q.options.find(o => o.value === answers[q.key]);
        if (selectedOpt) {
          if (selectedOpt.rate_per_sqft !== undefined) {
            baseRateSum += Number(selectedOpt.rate_per_sqft);
          }
          if (selectedOpt.tear_off_per_sqft !== undefined) {
            baseRateSum += Number(selectedOpt.tear_off_per_sqft);
          }
          if (selectedOpt.multiplier !== undefined) {
            multiplierProduct *= Number(selectedOpt.multiplier);
          }
        }
      }
    });

    const wasteFactor = data.modifiers.waste_factor || 0;
    const effectiveArea = area * (1 + wasteFactor);
    const baseCost = effectiveArea * baseRateSum;
    const adjustedCost = baseCost * multiplierProduct;
    
    const estimateLow = adjustedCost + (data.modifiers.permit_flat_fee || 0);
    const estimateHigh = estimateLow * (1 + (data.modifiers.range_spread_pct || 0) / 100);

    // Save lead
    const leadId = 'ld_' + crypto.randomBytes(4).toString('hex');
    const lead = {
      id: leadId,
      config_version: version,
      name: contact.name,
      phone: contact.phone,
      email: contact.email,
      answers: JSON.stringify(answers),
      estimate_low: Math.round(estimateLow),
      estimate_high: Math.round(estimateHigh),
    };

    await knex('leads').insert(lead);

    res.json({
      estimate_low: lead.estimate_low,
      estimate_high: lead.estimate_high,
      lead_id: leadId
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// --- Owner API ---

// Simple basic auth middleware
const auth = (req, res, next) => {
  const b64auth = (req.headers.authorization || '').split(' ')[1] || '';
  const [login, password] = Buffer.from(b64auth, 'base64').toString().split(':');
  
  if (login === 'marcus' && password === 'books') {
    return next();
  }
  res.set('WWW-Authenticate', 'Basic realm="401"');
  res.status(401).send('Authentication required.');
};

app.get('/api/owner/config', auth, async (req, res) => {
  try {
    const { version, data } = await getActiveConfig();
    res.json({ config_version: version, data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/owner/config', auth, async (req, res) => {
  try {
    const { data } = req.body;
    // Set all existing to inactive
    await knex('config').update({ active: false });
    
    // Insert new version
    const [id] = await knex('config').insert({
      data: JSON.stringify(data),
      active: true
    });
    
    res.json({ success: true, version: id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/owner/leads', auth, async (req, res) => {
  try {
    const leads = await knex('leads').orderBy('captured_at', 'desc');
    const parsedLeads = leads.map(l => ({
      ...l,
      answers: typeof l.answers === 'string' ? JSON.parse(l.answers) : l.answers
    }));
    res.json(parsedLeads);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
