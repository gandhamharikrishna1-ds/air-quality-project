const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/auth');

// @route POST /api/analyze
// @desc Analyze air quality based on rule-based scoring
// @access Protected
router.post('/analyze', verifyToken, (req, res) => {
  const { pm25, pm10, no2 } = req.body;

  // Validate inputs
  if (pm25 == null || pm10 == null || no2 == null) {
    return res.status(400).json({ message: 'Please provide all readings (PM2.5, PM10, NO2)' });
  }

  // AI Logic - Rule-based scoring
  let score = 0;

  // PM2.5 rules
  if (pm25 > 60) score += 2;
  else if (pm25 > 30) score += 1;

  // PM10 rules
  if (pm10 > 100) score += 2;
  else if (pm10 > 50) score += 1;

  // NO2 rules
  if (no2 > 80) score += 2;
  else if (no2 > 40) score += 1;

  // Determine risk level based on score
  let riskLevel = 'Low';
  let recommendation = 'Air quality is good. Enjoy outdoor activities!';

  if (score >= 5) {
    riskLevel = 'High';
    recommendation = 'Health alert: Everyone may begin to experience health effects. Avoid prolonged outdoor exertion.';
  } else if (score >= 3 && score <= 4) {
    riskLevel = 'Medium';
    recommendation = 'Unusually sensitive people should consider reducing prolonged or heavy exertion.';
  }

  res.json({
    score,
    riskLevel,
    recommendation,
    inputs: { pm25, pm10, no2 }
  });
});

module.exports = router;
