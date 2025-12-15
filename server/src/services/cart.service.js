const Cart = require('../models/cart.model');
const { ProductSize, ProductVariant, Product } = require('../models/product.model');

const modelCoupon = require('../models/counpon.model');

const { Op } = require('sequelize');

function totalPrice(price, discount, quantity) {
    if (discount && discount > 0) {
        return (price - (price * discount) / 100) * quantity;
    }
    return price * quantity;
}

class cartService {
    async addToCart(data) {
        const { userId, productId, idVariants, color, size, quantity = 1 } = data;

        if (!userId || !productId || !idVariants || !size) {
            throw new Error('Thiếu thông tin bắt buộc: userId, productId, idVariants, size');
        }

        const findProduct = await Product.findOne({ where: { id: productId } });
        if (!findProduct) throw new Error('Sản phẩm không tồn tại');

        // Lấy variant + size hiện tại
        const variant = await ProductVariant.findOne({ where: { id: idVariants } });
        if (!variant) throw new Error('Variant không tồn tại');

        const productSize = await ProductSize.findOne({
            where: { variantId: idVariants, size },
        });
        if (!productSize) throw new Error('Size không tồn tại');
        if (productSize.stock < quantity) throw new Error('Số lượng trong kho không đủ');

        // Kiểm tra giỏ hàng đã có sản phẩm này chưa
        const existingCart = await Cart.findOne({
            where: { userId, productId, color, size, idVariants },
        });

        if (existingCart) {
            // Cộng dồn số lượng
            existingCart.quantity += quantity;
            existingCart.totalPrice = totalPrice(findProduct.priceProduct, findProduct.discount, existingCart.quantity);
            await existingCart.save();
        } else {
            await Cart.create({
                ...data,
                totalPrice: totalPrice(findProduct.priceProduct, findProduct.discount, quantity),
            });
        }

        // Trừ stock
        productSize.stock -= quantity;
        await productSize.save();

        return { message: 'Thêm sản phẩm vào giỏ hàng thành công' };
    }

    async getCartByUserId(userId) {
        if (!userId) throw new Error('Thiếu userId');
        const cartItems = await Cart.findAll({ where: { userId } });
        const today = new Date();

        // Tìm coupon phù hợp
        const coupon = await modelCoupon.findAll({
            where: {
                startDate: { [Op.lte]: today },
                endDate: { [Op.gte]: today },
                quantity: { [Op.gt]: 0 },
                minPrice: { [Op.lte]: cartItems.reduce((acc, item) => acc + item.totalPrice, 0) },
            },
        });
        const data = await Promise.all(
            cartItems.map(async (item) => {
                const product = await Product.findOne({ where: { id: item.productId } });
                const variant = await ProductVariant.findOne({ where: { id: item.idVariants } });
                return { ...item.dataValues, product, variant };
            }),
        );
        return { data, coupon };
    }

    async removeCartItem(id) {
        const cartItem = await Cart.findOne({ where: { id } });
        if (!cartItem) throw new Error('Giỏ hàng không tồn tại');
        await cartItem.destroy();
        const productSize = await ProductSize.findOne({
            where: { variantId: cartItem.idVariants, size: cartItem.size },
        });
        if (productSize) {
            productSize.stock += cartItem.quantity;
            await productSize.save();
        }
        return { message: 'Xóa sản phẩm khỏi giỏ hàng thành công' };
    }

    async updateQuantityCart(id, quantity) {
        // 1. Tìm cart item
        const cartItem = await Cart.findOne({ where: { id } });
        if (!cartItem) throw new Error('Giỏ hàng không tồn tại');

        // 2. Lấy sản phẩm & size
        const findProduct = await Product.findOne({ where: { id: cartItem.productId } });
        if (!findProduct) throw new Error('Sản phẩm không tồn tại');

        const productSize = await ProductSize.findOne({
            where: { variantId: cartItem.idVariants, size: cartItem.size },
        });
        if (!productSize) throw new Error('Size không tồn tại');

        // 3. Validate số lượng
        if (quantity < 1) throw new Error('Số lượng không hợp lệ');

        // Tính sự thay đổi số lượng
        const oldQuantity = cartItem.quantity;
        const delta = quantity - oldQuantity;

        // Nếu tăng thêm thì check tồn kho
        if (delta > 0 && productSize.stock < delta) {
            throw new Error('Số lượng trong kho không đủ');
        }

        // 4. Update cart
        cartItem.quantity = quantity;
        cartItem.totalPrice = totalPrice(findProduct.priceProduct, findProduct.discount, quantity);
        await cartItem.save();

        // 5. Update tồn kho
        productSize.stock -= delta; // nếu delta > 0 => giảm stock, nếu delta < 0 => hoàn lại stock
        await productSize.save();

        return { message: 'Cập nhật số lượng sản phẩm thành công' };
    }

    async getInfoCart(userId) {
        const cartItems = await Cart.findAll({ where: { userId } });
        const data = await Promise.all(
            cartItems.map(async (item) => {
                const product = await Product.findOne({ where: { id: item.productId } });
                const variant = await ProductVariant.findOne({ where: { id: item.idVariants } });
                const coupon = await modelCoupon.findOne({ where: { nameCoupon: item.nameCounpon } });
                return { ...item.dataValues, product, variant, coupon };
            }),
        );
        return data;
    }
    async applyCoupon(userId, couponId) {
        const cartItems = await Cart.findAll({ where: { userId } });
        const coupon = await modelCoupon.findOne({ where: { nameCoupon: couponId } });
        await cartItems.forEach(async (item) => {
            item.nameCounpon = coupon.nameCoupon;
            await item.save();
        });

        return { message: 'Áp dụng mã giảm giá thành công' };
    }

    async updateInfoCart(userId, fullName, email, phoneNumber, address, note) {
        const cartItems = await Cart.findAll({ where: { userId } });
        cartItems.forEach(async (item) => {
            item.fullName = fullName;
            item.email = email;
            item.phoneNumber = phoneNumber;
            item.address = address;
            item.note = note;
            await item.save();
        });
        return { message: 'Cập nhật thông tin giỏ hàng thành công' };
    }
}

module.exports = new cartService();
