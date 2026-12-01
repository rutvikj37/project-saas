const express = require('express');
const downloadService = require('../services/downloadService');
const { asyncHandler } = require('../utils/response');

const router = express.Router();

router.get(
  '/stream/:token',
  asyncHandler(async (req, res) => {
    await downloadService.streamBySignedToken(req.params.token, req, res);
  })
);

module.exports = router;
