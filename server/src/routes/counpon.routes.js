const express = require('express');
const router = express.Router();

const { asyncHandler, authUser } = require('../auth/checkAuth');

const controllerCoupon = require('../controllers/counpon.controller');

router.post('/create', asyncHandler(controllerCoupon.createCoupon));
router.get('/getAll', asyncHandler(controllerCoupon.getAllCoupon));
router.put('/update/:id', asyncHandler(controllerCoupon.updateCoupon));
router.delete('/delete/:id', asyncHandler(controllerCoupon.deleteCoupon));
router.post('/add-coupon-to-cart', authUser, asyncHandler(controllerCoupon.addCouponToCart));

module.exports = router;
