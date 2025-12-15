const express = require('express');
const router = express.Router();

const { authUser, asyncHandler, authAdmin } = require('../auth/checkAuth');

const controllerCart = require('../controllers/cart.controller');

router.post('/create', authUser, asyncHandler(controllerCart.create));
router.get('/user', authUser, asyncHandler(controllerCart.getCartByUserId));
router.delete('/remove/:id', authUser, asyncHandler(controllerCart.removeCartItem));
router.put('/update/:id', authUser, asyncHandler(controllerCart.updateQuantityCart));
router.get('/info', authUser, asyncHandler(controllerCart.getInfoCart));
router.post('/apply-coupon', authUser, asyncHandler(controllerCart.applyCoupon));
router.put('/update-info', authUser, asyncHandler(controllerCart.updateInfoCart));

module.exports = router;
