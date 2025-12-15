const { BadRequestError } = require('../core/error.response');
const { OK } = require('../core/success.response');

const cartService = require('../services/cart.service');

class cartController {
    async create(req, res) {
        try {
            const data = req.body;
            const { id } = req.user;
            data.userId = id;
            const cartItem = await cartService.addToCart(data);
            res.status(200).json({
                success: true,
                message: 'Thêm vào giỏ hàng thành công',
                metadata: cartItem,
            });
        } catch (err) {
            res.status(400).json({ success: false, message: err.message });
        }
    }

    async getCartByUserId(req, res) {
        const { id } = req.user;
        if (!id) throw new BadRequestError(400, 'Thiếu userId');
        const cartItems = await cartService.getCartByUserId(id);
        new OK({
            message: 'Lấy giỏ hàng thành công',
            metadata: cartItems,
        }).send(res);
    }

    async removeCartItem(req, res) {
        const { id } = req.params;
        const cartItem = await cartService.removeCartItem(id);
        new OK({
            message: 'Xóa sản phẩm khỏi giỏ hàng thành công',
            metadata: cartItem,
        }).send(res);
    }

    async updateQuantityCart(req, res) {
        const { id } = req.params;
        const { quantity } = req.body;
        const cartItem = await cartService.updateQuantityCart(id, quantity);
        new OK({
            message: 'Cập nhật số lượng sản phẩm thành công',
            metadata: cartItem,
        }).send(res);
    }

    async getInfoCart(req, res) {
        const { id } = req.user;
        const cartItems = await cartService.getInfoCart(id);
        new OK({
            message: 'Lấy thông tin giỏ hàng thành công',
            metadata: cartItems,
        }).send(res);
    }

    async applyCoupon(req, res) {
        const { id } = req.user;
        const { couponId } = req.body;
        const cartItem = await cartService.applyCoupon(id, couponId);
        new OK({
            message: 'Áp dụng mã giảm giá thành công',
            metadata: cartItem,
        }).send(res);
    }

    async updateInfoCart(req, res) {
        const { id } = req.user;
        const { fullName, email, phoneNumber, address, note } = req.body;
        const cartItem = await cartService.updateInfoCart(id, fullName, email, phoneNumber, address, note);
        new OK({
            message: 'Cập nhật thông tin giỏ hàng thành công',
            metadata: cartItem,
        }).send(res);
    }
}

module.exports = new cartController();
