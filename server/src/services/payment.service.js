const Payment = require('../models/payment.model');
const Cart = require('../models/cart.model');
const modelCoupon = require('../models/counpon.model');
const { Product, ProductVariant } = require('../models/product.model');

const crypto = require('crypto');
const https = require('https');

const { VNPay, ignoreLogger, ProductCode, VnpLocale, dateFormat } = require('vnpay');

function generatePayID() {
    // Tạo ID thanh toán bao gồm cả giây để tránh trùng lặp
    const now = new Date();
    const timestamp = now.getTime();
    const seconds = now.getSeconds().toString().padStart(2, '0');
    const milliseconds = now.getMilliseconds().toString().padStart(3, '0');
    return `PAY${timestamp}${seconds}${milliseconds}`;
}

class paymentService {
    async createPayment(userId, typePayment) {
        const findCart = await Cart.findAll({ where: { userId } });
        let totalPrice = 0;

        if (findCart[0].nameCounpon) {
            const findCounpon = await modelCoupon.findOne({ where: { nameCoupon: findCart[0].nameCounpon } });
            totalPrice =
                findCart.reduce((acc, item) => acc + item.totalPrice, 0) -
                findCart.reduce((acc, item) => acc + (item.totalPrice * findCounpon.discount) / 100, 0);
        } else {
            totalPrice = findCart.reduce((acc, item) => acc + item.totalPrice, 0);
        }

        if (typePayment === 'cod') {
            const paymentId = generatePayID();
            await Promise.all(
                findCart.map(async (item) => {
                    return await Payment.create({
                        idPayment: paymentId,
                        userId: userId,
                        productId: item.productId,
                        quantity: item.quantity,
                        color: item.color,
                        size: item.size,
                        idVariants: item.idVariants,
                        totalPrice: item.totalPrice,
                        fullName: item.fullName,
                        phoneNumber: item.phoneNumber,
                        address: item.address,
                        status: 'pending',
                        typePayment: typePayment,
                        nameCounpon: item.nameCounpon,
                        note: item.note,
                        email: item.email,
                    });
                }),
            );
            await Cart.destroy({ where: { userId: userId } });
            return paymentId;
        }
        if (typePayment === 'momo') {
            return new Promise((resolve, reject) => {
                const accessKey = 'F8BBA842ECF85';
                const secretKey = 'K951B6PE1waDMi640xX08PD3vg6EkVlz';
                const partnerCode = 'MOMO';
                const orderId = partnerCode + new Date().getTime();
                const requestId = orderId;
                const orderInfo = `Thanh toan don hang ${findCart[0].userId}`;
                const redirectUrl = 'http://localhost:3001/api/payment/momo';
                const ipnUrl = 'http://localhost:3001/api/payment/momo';
                const requestType = 'payWithMethod';
                const amount = totalPrice;
                const extraData = '';

                const rawSignature =
                    'accessKey=' +
                    accessKey +
                    '&amount=' +
                    amount +
                    '&extraData=' +
                    extraData +
                    '&ipnUrl=' +
                    ipnUrl +
                    '&orderId=' +
                    orderId +
                    '&orderInfo=' +
                    orderInfo +
                    '&partnerCode=' +
                    partnerCode +
                    '&redirectUrl=' +
                    redirectUrl +
                    '&requestId=' +
                    requestId +
                    '&requestType=' +
                    requestType;

                const signature = crypto.createHmac('sha256', secretKey).update(rawSignature).digest('hex');

                const requestBody = JSON.stringify({
                    partnerCode,
                    partnerName: 'Test',
                    storeId: 'MomoTestStore',
                    requestId,
                    amount,
                    orderId,
                    orderInfo,
                    redirectUrl,
                    ipnUrl,
                    lang: 'vi',
                    requestType,
                    autoCapture: true,
                    extraData,
                    orderGroupId: '',
                    signature,
                });

                const options = {
                    hostname: 'test-payment.momo.vn',
                    port: 443,
                    path: '/v2/gateway/api/create',
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Content-Length': Buffer.byteLength(requestBody),
                    },
                };

                const req = https.request(options, (res) => {
                    let data = '';
                    res.on('data', (chunk) => {
                        data += chunk;
                    });
                    res.on('end', () => {
                        try {
                            resolve(JSON.parse(data));
                        } catch (err) {
                            reject(err);
                        }
                    });
                });

                req.on('error', (e) => reject(e));
                req.write(requestBody);
                req.end();
            });
        }
        if (typePayment === 'vnpay') {
            const vnpay = new VNPay({
                tmnCode: 'DH2F13SW',
                secureSecret: '7VJPG70RGPOWFO47VSBT29WPDYND0EJG',
                vnpayHost: 'https://sandbox.vnpayment.vn',
                testMode: true, // tùy chọn
                hashAlgorithm: 'SHA512', // tùy chọn
                loggerFn: ignoreLogger, // tùy chọn
            });
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            const vnpayResponse = await vnpay.buildPaymentUrl({
                vnp_Amount: totalPrice, //
                vnp_IpAddr: '127.0.0.1', //
                vnp_TxnRef: `${findCart[0]?.userId} + ${generatePayID()}`, // Sử dụng paymentId thay vì singlePaymentId
                vnp_OrderInfo: `Thanh toan don hang ${findCart[0]?.userId}`,
                vnp_OrderType: ProductCode.Other,
                vnp_ReturnUrl: `http://localhost:3001/api/payment/vnpay`, //
                vnp_Locale: VnpLocale.VN, // 'vn' hoặc 'en'
                vnp_CreateDate: dateFormat(new Date()), // tùy chọn, mặc định là hiện tại
                vnp_ExpireDate: dateFormat(tomorrow), // tùy chọn
            });

            return vnpayResponse;
        }
    }

    async momoCallback(userId, resultCode) {
        console.log('123123', userId, resultCode);

        if (resultCode === '0') {
            const findCart = await Cart.findAll({ where: { userId: userId } });
            const paymentId = generatePayID();
            await Promise.all(
                findCart.map(async (item) => {
                    return await Payment.create({
                        idPayment: paymentId,
                        userId: userId,
                        productId: item.productId,
                        quantity: item.quantity,
                        color: item.color,
                        size: item.size,
                        idVariants: item.idVariants,
                        totalPrice: item.totalPrice,
                        fullName: item.fullName,
                        phoneNumber: item.phoneNumber,
                        address: item.address,
                        status: 'pending',
                        typePayment: 'momo',
                        nameCounpon: item.nameCounpon,
                        note: item.note,
                        email: item.email,
                    });
                }),
            );
            await Cart.destroy({ where: { userId: userId } });
            return paymentId;
        }
    }

    async getPaymentById(id) {
        const payment = await Payment.findAll({ where: { idPayment: id } });
        const data = await Promise.all(
            payment.map(async (item) => {
                const product = await Product.findOne({ where: { id: item.productId } });
                const variant = await ProductVariant.findOne({ where: { id: item.idVariants } });
                return { ...item.dataValues, product, variant };
            }),
        );
        return { data };
    }

    async vnpayCallback(vnp_ResponseCode, vnp_OrderInfo) {
        const id = vnp_OrderInfo.split(' ')[4];
        const findCart = await Cart.findAll({ where: { userId: id } });
        const paymentId = generatePayID();
        await Promise.all(
            findCart.map(async (item) => {
                return await Payment.create({
                    idPayment: paymentId,
                    userId: id,
                    productId: item.productId,
                    quantity: item.quantity,
                    color: item.color,
                    size: item.size,
                    idVariants: item.idVariants,
                    totalPrice: item.totalPrice,
                    fullName: item.fullName,
                    phoneNumber: item.phoneNumber,
                    address: item.address,
                    status: 'pending',
                    typePayment: 'vnpay',
                    nameCounpon: item.nameCounpon,
                    note: item.note,
                    email: item.email,
                });
            }),
        );
        await Cart.destroy({ where: { userId: id } });
        return paymentId;
    }

    async getPaymentsUser(userId) {
        const payments = await Payment.findAll({
            where: { userId },
            raw: true,
        });

        // Gom nhóm theo idPayment
        const ordersMap = {};

        for (const item of payments) {
            // Lấy product và variant cho từng item
            const product = await Product.findOne({ where: { id: item.productId }, raw: true });
            const variant = await ProductVariant.findOne({ where: { id: item.idVariants }, raw: true });

            const orderItem = {
                id: item.id,
                productId: item.productId,
                quantity: item.quantity,
                price: item.totalPrice, // có thể tách thành pricePerItem nếu muốn
                size: item.size,
                color: item.color,
                product,
                variant,
            };

            if (!ordersMap[item.idPayment]) {
                ordersMap[item.idPayment] = {
                    idPayment: item.idPayment,
                    userId: item.userId,
                    fullName: item.fullName,
                    email: item.email,
                    phoneNumber: item.phoneNumber,
                    address: item.address,
                    note: item.note,
                    totalPrice: item.totalPrice, // tổng tiền đơn (chú ý nếu bạn lưu tổng tiền trên từng item thì phải cộng lại)
                    typePayment: item.typePayment,
                    status: item.status,
                    createdAt: item.createdAt,
                    updatedAt: item.updatedAt,
                    items: [],
                };
            }

            ordersMap[item.idPayment].items.push(orderItem);
        }

        return Object.values(ordersMap);
    }

    async cancelPayment(id) {
        const payment = await Payment.findOne({ where: { idPayment: id } });
        payment.status = 'cancel';
        await payment.save();
        return payment;
    }

    async getPaymentsAdmin() {
        const payments = await Payment.findAll({ raw: true });

        const ordersMap = {};

        for (const item of payments) {
            const variant = await ProductVariant.findOne({ where: { id: item.idVariants }, raw: true });
            const product = await Product.findOne({ where: { id: item.productId }, raw: true });
            const orderItem = {
                id: item.id,
                productId: item.productId,
                quantity: item.quantity,
                size: item.size,
                color: item.color,
                price: item.totalPrice, // nếu totalPrice trong DB là giá sản phẩm
                images: variant.images,
                product,
                variant,
            };

            if (!ordersMap[item.idPayment]) {
                ordersMap[item.idPayment] = {
                    idPayment: item.idPayment,
                    userId: item.userId,
                    fullName: item.fullName,
                    email: item.email,
                    phoneNumber: item.phoneNumber,
                    address: item.address,
                    note: item.note,
                    typePayment: item.typePayment,
                    status: item.status,
                    createdAt: item.createdAt,
                    updatedAt: item.updatedAt,
                    totalPrice: 0, // tổng tiền đơn hàng
                    items: [],
                };
            }

            // push sản phẩm vào items
            ordersMap[item.idPayment].items.push(orderItem);

            // cộng dồn tổng tiền
            ordersMap[item.idPayment].totalPrice += item.totalPrice;
        }

        return Object.values(ordersMap);
    }

    async updateStatusPayment(id, status) {
        const payment = await Payment.findOne({ where: { idPayment: id } });
        payment.status = status;
        await payment.save();
        return payment;
    }
}

module.exports = new paymentService();
