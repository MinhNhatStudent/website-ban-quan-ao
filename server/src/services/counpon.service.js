const modelCounpon = require('../models/counpon.model');

class CounponService {
    async createCoupon(nameCoupon, discount, quantity, startDate, endDate, minPrice) {
        const coupon = await modelCounpon.create({ nameCoupon, discount, quantity, startDate, endDate, minPrice });
        return coupon;
    }

    async getAllCoupon() {
        const coupons = await modelCounpon.findAll();
        return coupons;
    }

    async updateCoupon(id, nameCoupon, discount, quantity, startDate, endDate, minPrice) {
        const coupon = await modelCounpon.findByPk(id);
        if (!coupon) {
            throw new Error('Mã giảm giá không tồn tại');
        }
        coupon.nameCoupon = nameCoupon;
        coupon.discount = discount;
        coupon.quantity = quantity;
        coupon.startDate = startDate;
        coupon.endDate = endDate;
        coupon.minPrice = minPrice;
        await coupon.save();
        return coupon;
    }

    async deleteCoupon(id) {
        const coupon = await modelCounpon.findByPk(id);
        if (!coupon) {
            throw new Error('Mã giảm giá không tồn tại');
        }
        await coupon.destroy();
        return coupon;
    }
}

module.exports = new CounponService();
