const CounponService = require('../services/counpon.service');

const { OK } = require('../core/success.response');

class CounponController {
    async createCoupon(req, res) {
        const { nameCoupon, discount, quantity, startDate, endDate, minPrice } = req.body;
        const coupon = await CounponService.createCoupon(nameCoupon, discount, quantity, startDate, endDate, minPrice);
        new OK({
            message: 'Tạo mã giảm giá thành công',
            metadata: coupon,
        }).send(res);
    }

    async getAllCoupon(req, res) {
        const coupons = await CounponService.getAllCoupon();
        new OK({
            message: 'Lấy tất cả mã giảm giá thành công',
            metadata: coupons,
        }).send(res);
    }

    async updateCoupon(req, res) {
        const { id, nameCoupon, discount, quantity, startDate, endDate, minPrice } = req.body;
        const coupon = await CounponService.updateCoupon(
            id,
            nameCoupon,
            discount,
            quantity,
            startDate,
            endDate,
            minPrice,
        );
        new OK({
            message: 'Cập nhật mã giảm giá thành công',
            metadata: coupon,
        }).send(res);
    }

    async deleteCoupon(req, res) {
        const { id } = req.params;
        await CounponService.deleteCoupon(id);
        new OK({
            message: 'Xóa mã giảm giá thành công',
        }).send(res);
    }
}

module.exports = new CounponController();
