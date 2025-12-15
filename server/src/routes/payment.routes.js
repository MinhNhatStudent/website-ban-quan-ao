const express = require('express');
const router = express.Router();

const { authUser, asyncHandler } = require('../auth/checkAuth');

const controllerPayment = require('../controllers/payment.controller');

router.post('/create', authUser, asyncHandler(controllerPayment.createPayment));
router.get('/momo', asyncHandler(controllerPayment.momoCallback));
router.get('/success/:id', asyncHandler(controllerPayment.getPaymentById));
router.get('/vnpay', asyncHandler(controllerPayment.vnpayCallback));
router.get('/user', authUser, asyncHandler(controllerPayment.getPaymentsUser));
router.put('/cancel/:id', authUser, asyncHandler(controllerPayment.cancelPayment));

router.get('/admin', authUser, asyncHandler(controllerPayment.getPaymentsAdmin));
router.put('/admin/:id', authUser, asyncHandler(controllerPayment.updateStatusPayment));

module.exports = router;
