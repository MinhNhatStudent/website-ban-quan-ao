// services/product.service.js
const { Product, ProductVariant, ProductSize } = require('../models/product.model');
const Payment = require('../models/payment.model');
const PreviewProduct = require('../models/previewProduct.model');
const { Op } = require('sequelize');
const Sequelize = require('sequelize');
const User = require('../models/users.model');
const WatchProduct = require('../models/watchProduct.model');

class ProductService {
    async uploadImage(file) {
        return file.filename;
    }

    // Thêm sản phẩm
    async createProduct(data) {
        const { nameProduct, description, category, priceProduct, discount, variants } = data;

        // Tạo Product
        const product = await Product.create(
            {
                nameProduct,
                description,
                category,
                priceProduct,
                discount,
                variants: variants.map((v) => ({
                    color: v.color,
                    images: v.images,
                    sizes: v.sizes.map((s) => ({ size: s.size, stock: s.stock })),
                })),
            },
            {
                include: [
                    {
                        model: ProductVariant,
                        as: 'variants',
                        include: [{ model: ProductSize, as: 'sizes' }],
                    },
                ],
            },
        );

        return product;
    }

    // Lấy tất cả
    async getAllProducts() {
        const findProduct = await Product.findAll({
            include: [
                {
                    model: ProductVariant,
                    as: 'variants',
                    include: [{ model: ProductSize, as: 'sizes' }],
                },
                {
                    model: PreviewProduct,
                    as: 'previewProducts',
                },
            ],
        });

        // ✅ lấy số lần mua group by productId
        const totalBuyProduct = await Payment.findAll({
            attributes: ['productId', [Sequelize.fn('COUNT', Sequelize.col('id')), 'count']],
            where: { productId: { [Op.in]: findProduct.map((p) => p.id) } },
            group: ['productId'],
            raw: true,
        });

        const totalMap = totalBuyProduct.reduce((acc, item) => {
            acc[item.productId] = parseInt(item.count, 10);
            return acc;
        }, {});

        // ✅ lấy trung bình rating group by productId
        const avgRatingProduct = await PreviewProduct.findAll({
            attributes: ['productId', [Sequelize.fn('AVG', Sequelize.col('rating')), 'avgRating']],
            where: { productId: { [Op.in]: findProduct.map((p) => p.id) } },
            group: ['productId'],
            raw: true,
        });

        const ratingMap = avgRatingProduct.reduce((acc, item) => {
            acc[item.productId] = parseFloat(item.avgRating).toFixed(1); // giữ 1 số thập phân
            return acc;
        }, {});

        // gán count và rating vào từng product
        const data = findProduct.map((p) => ({
            ...p.dataValues,
            totalBuyProduct: totalMap[p.id] || 0,
            avgRating: ratingMap[p.id] || null, // null nếu chưa có review
        }));

        return data;
    }

    // Lấy chi tiết
    async getProductById(id, userId) {
        const product = await Product.findByPk(id, {
            include: [
                {
                    model: ProductVariant,
                    as: 'variants',
                    include: [{ model: ProductSize, as: 'sizes' }],
                },
                {
                    model: PreviewProduct,
                    as: 'previewProducts',
                    include: [
                        {
                            model: User,
                            as: 'user',
                            attributes: ['id', 'fullName', 'email', 'avatar'], // lấy thông tin cơ bản
                        },
                    ],
                },
            ],
        });

        const watchProduct = await WatchProduct.findOne({ where: { userId, productId: id } });
        if (watchProduct) return product;
        await WatchProduct.create({ userId, productId: id });

        return product;
    }

    async updateProduct(id, data) {
        const { nameProduct, description, category, priceProduct, discount, variants = [] } = data;

        // Lấy product + variants + sizes
        const product = await Product.findByPk(id, {
            include: { model: ProductVariant, as: 'variants', include: { model: ProductSize, as: 'sizes' } },
        });
        if (!product) throw new Error('Sản phẩm không tồn tại');

        // Update product
        await product.update({ nameProduct, description, category, priceProduct, discount });

        // Tạo danh sách id variant gửi lên (có id)
        const sentVariantIds = variants.map((v) => v.id).filter(Boolean);

        // Xóa các variant cũ không có trong request
        for (const oldVar of product.variants) {
            if (!sentVariantIds.includes(oldVar.id)) {
                await ProductSize.destroy({ where: { variantId: oldVar.id } });
                await oldVar.destroy();
            }
        }

        // Update / create variants
        for (const v of variants) {
            let variant;

            if (v.id) {
                // Variant cũ
                variant = product.variants.find((varr) => varr.id === v.id);
                if (variant) await variant.update({ color: v.color, images: v.images });
                else {
                    // Trường hợp gửi id nhưng không tìm thấy: tạo mới
                    variant = await ProductVariant.create({ productId: product.id, color: v.color, images: v.images });
                }
            } else {
                // Variant mới
                variant = await ProductVariant.create({ productId: product.id, color: v.color, images: v.images });
            }

            // Sizes
            const sizes = v.sizes || [];
            const currentSizes = await ProductSize.findAll({ where: { variantId: variant.id } });
            const sentSizeIds = sizes.map((s) => s.id).filter(Boolean);

            // Xóa size cũ không còn trong request
            for (const oldSize of currentSizes) {
                if (!sentSizeIds.includes(oldSize.id)) await oldSize.destroy();
            }

            // Update / create size
            for (const s of sizes) {
                if (s.id) {
                    const size = currentSizes.find((sz) => sz.id === s.id);
                    if (size) await size.update({ size: s.size, stock: s.stock });
                    else await ProductSize.create({ variantId: variant.id, size: s.size, stock: s.stock });
                } else {
                    await ProductSize.create({ variantId: variant.id, size: s.size, stock: s.stock });
                }
            }
        }

        // Trả về product đầy đủ sau update
        return await Product.findByPk(id, {
            include: { model: ProductVariant, as: 'variants', include: { model: ProductSize, as: 'sizes' } },
        });
    }

    async deleteProduct(id) {
        // Lấy product + variants + sizes
        const product = await Product.findByPk(id, {
            include: { model: ProductVariant, as: 'variants', include: { model: ProductSize, as: 'sizes' } },
        });

        if (!product) throw new Error('Sản phẩm không tồn tại');

        // Xoá tất cả size
        for (const variant of product.variants) {
            await ProductSize.destroy({ where: { variantId: variant.id } });
        }

        // Xoá tất cả variant
        await ProductVariant.destroy({ where: { productId: product.id } });

        // Xoá product
        await product.destroy();

        return { message: 'Xoá sản phẩm thành công' };
    }

    async filterProducts(category, price, discount, sort) {
        try {
            let where = {};

            // filter by category
            if (category) {
                // category có thể là 1 hoặc nhiều (comma separated)
                const categories = category.split(',');
                where.category = { [Op.in]: categories };
            }

            // filter by price
            if (price) {
                if (price === 'high-low') {
                    // sort xử lý riêng bên dưới
                } else {
                    const [min, max] = price.split('-').map(Number);
                    where.priceProduct = { [Op.between]: [min * 1000, max * 1000] }; // nhân 1000 nếu bạn lưu đơn vị VND
                }
            }

            // filter by discount
            if (discount) {
                const [min, max] = discount.split('-').map(Number);
                where.discount = { [Op.between]: [min, max] };
            }

            // sort
            let order = [['createdAt', 'DESC']];
            if (sort === 'low-high') {
                order = [['priceProduct', 'ASC']];
            }
            if (sort === 'high-low' || price === 'high-low') {
                order = [['priceProduct', 'DESC']];
            }

            const products = await Product.findAll({
                where,
                include: [
                    {
                        model: ProductVariant,
                        as: 'variants',
                        include: [{ model: ProductSize, as: 'sizes' }],
                    },
                ],
                order,
            });

            return products;
        } catch (err) {
            console.error(err);
            throw new Error('Server error');
        }
    }

    async searchProduct(q) {
        const products = await Product.findAll({
            where: {
                nameProduct: { [Op.like]: `%${q}%` },
            },
            include: [
                {
                    model: ProductVariant,
                    as: 'variants',
                    include: [{ model: ProductSize, as: 'sizes' }],
                },
            ],
        });
        return products;
    }
}

module.exports = new ProductService();
