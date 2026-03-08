const express = require('express');
const { getQuote, getSwapQuote } = require('../services/quote-service');

const router = express.Router();

router.get('/quote', async (req, res, next) => {
  try {
    const quote = await getQuote(req.query || {});
    res.status(200).json({ success: true, data: quote, request_id: req.context?.requestId });
  } catch (error) {
    next(error);
  }
});

router.post('/swap-quote', async (req, res, next) => {
  try {
    const quote = await getSwapQuote(req.body || {});
    res.status(200).json({ success: true, data: quote, request_id: req.context?.requestId });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
