const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/hospital.controller');
const { authMiddleware } = require('../middleware/auth.middleware');
const Hospital = require('../models/Hospital.model');
const ApiResponse = require('../utils/ApiResponse');

router.use(authMiddleware);

// Search hospital names for autocomplete (user's saved hospitals)
router.get('/search', async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    const filter = { user_id: req.user.user_id };
    if (q) filter.hospital_name = { $regex: q, $options: 'i' };

    const hospitals = await Hospital.find(filter)
      .select('hospital_name')
      .sort({ hospital_name: 1 })
      .limit(20);

    const seen = new Set();
    const unique = hospitals.filter(h => {
      const key = h.hospital_name.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    return res.status(200).json(new ApiResponse(200, unique.map(h => h.hospital_name)));
  } catch (error) { next(error); }
});

// Proxy Nominatim OSM search — avoids browser CORS/User-Agent issues
router.get('/osm-search', async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    if (!q || q.length < 2) return res.status(200).json(new ApiResponse(200, []));

    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q + ' hospital')}&format=json&namedetails=1&limit=10&countrycodes=in&addressdetails=0`;

    // Node 18+ has native fetch; fallback to https module for older versions
    let data = [];
    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'AsogyaHealthApp/1.0 (health-records-app)',
          'Accept-Language': 'en-US,en',
        },
      });
      data = await response.json();
    } catch {
      // If fetch not available, use https
      const https = require('https');
      data = await new Promise((resolve, reject) => {
        https.get(url, { headers: { 'User-Agent': 'AsogyaHealthApp/1.0' } }, (r) => {
          let body = '';
          r.on('data', chunk => body += chunk);
          r.on('end', () => { try { resolve(JSON.parse(body)); } catch { resolve([]); } });
        }).on('error', reject);
      });
    }

    const names = data
      .map(p => (p.namedetails?.name || p.display_name?.split(',')[0] || '').trim())
      .filter(name => name.length > 2);

    // Deduplicate
    const unique = [...new Set(names)];
    return res.status(200).json(new ApiResponse(200, unique));
  } catch (error) { next(error); }
});

router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getOne);
router.post('/', ctrl.create);
router.put('/:id', ctrl.update);
router.delete('/:id', ctrl.softDelete);

module.exports = router;
