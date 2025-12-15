const paymentService = require('../services/payment.service');

const { OK } = require('../core/success.response');

class paymentController {
    async createPayment(req, res) {
        const { id } = req.user;
        const { typePayment } = req.body;
        const payment = await paymentService.createPayment(id, typePayment);
        new OK({
            message: 'Tạo thanh toán thành công',
            metadata: payment,
        }).send(res);
    }

    async momoCallback(req, res) {
        const { orderInfo, resultCode } = req.query;
        const id = orderInfo.split(' ')[4];
        const payment = await paymentService.momoCallback(id, resultCode);
        res.redirect(`${process.env.CLIENT_URL}/payment-success/${payment}`);
    }

    async getPaymentById(req, res) {
        const { id } = req.params;
        const payment = await paymentService.getPaymentById(id);
        new OK({
            message: 'Lấy thanh toán thành công',
            metadata: payment,
        }).send(res);
    }

    async vnpayCallback(req, res) {
        const { vnp_ResponseCode, vnp_OrderInfo } = req.query;
        const payment = await paymentService.vnpayCallback(vnp_ResponseCode, vnp_OrderInfo);
        res.redirect(`${process.env.CLIENT_URL}/payment-success/${payment}`);
    }

    async getPaymentsUser(req, res) {
        const { id } = req.user;
        const payments = await paymentService.getPaymentsUser(id);
        new OK({
            message: 'Lấy thanh toán thành công',
            metadata: payments,
        }).send(res);
    }

    async cancelPayment(req, res) {
        const { id } = req.params;
        const payment = await paymentService.cancelPayment(id);
        new OK({
            message: 'Hủy thanh toán thành công',
            metadata: payment,
        }).send(res);
    }

    async getPaymentsAdmin(req, res) {
        const payments = await paymentService.getPaymentsAdmin();
        new OK({
            message: 'Lấy thanh toán thành công',
            metadata: payments,
        }).send(res);
    }

    async updateStatusPayment(req, res) {
        const { id } = req.params;
        const { status } = req.body;
        const payment = await paymentService.updateStatusPayment(id, status);
        new OK({
            message: 'Cập nhật trạng thái thanh toán thành công',
            metadata: payment,
        }).send(res);
    }
}

module.exports = new paymentController();
