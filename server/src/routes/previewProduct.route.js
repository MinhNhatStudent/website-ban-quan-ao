const express = require('express');
const router = express.Router();

const { authUser, asyncHandler } = require('../auth/checkAuth');

const controllerPreviewProduct = require('../controllers/previewProduct.controller');

router.post('/create', authUser, asyncHandler(controllerPreviewProduct.createPreviewProduct));

module.exports = router;
