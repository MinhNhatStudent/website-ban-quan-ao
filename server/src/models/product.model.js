const { DataTypes } = require('sequelize');
const { connect } = require('../config/connectDB');

const Payment = require('../models/payment.model');
const WatchProduct = require('../models/watchProduct.model');
// Product
const Product = connect.define(
    'Product',
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        nameProduct: { type: DataTypes.STRING, allowNull: false },
        description: DataTypes.TEXT,
        category: { type: DataTypes.UUID, allowNull: false },
        priceProduct: { type: DataTypes.INTEGER, allowNull: false },
        discount: { type: DataTypes.INTEGER, defaultValue: 0 },
    },
    { tableName: 'products', timestamps: true },
);

// ProductVariant
const ProductVariant = connect.define(
    'ProductVariant',
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        productId: {
            type: DataTypes.UUID,
            allowNull: false,
        },
        color: { type: DataTypes.STRING, allowNull: false },
        images: { type: DataTypes.STRING, allowNull: true },
    },
    { tableName: 'product_variants', timestamps: true },
);

// ProductSize
const ProductSize = connect.define(
    'ProductSize',
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        variantId: {
            type: DataTypes.UUID,
            allowNull: false,
        },
        size: { type: DataTypes.STRING, allowNull: false },
        stock: { type: DataTypes.INTEGER, defaultValue: 0 },
    },
    { tableName: 'product_sizes', timestamps: true },
);

// Associations
Product.hasMany(ProductVariant, { foreignKey: 'productId', as: 'variants' });
ProductVariant.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

ProductVariant.hasMany(ProductSize, { foreignKey: 'variantId', as: 'sizes' });
ProductSize.belongsTo(ProductVariant, { foreignKey: 'variantId', as: 'variant' });

// payment.model.js
Payment.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

// product.model.js
Product.hasMany(Payment, { foreignKey: 'productId', as: 'payments' });

module.exports = { Product, ProductVariant, ProductSize };
