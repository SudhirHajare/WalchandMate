const express = require('express');
const router = express.Router();

router.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'WalchandMate Signaling Server',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
