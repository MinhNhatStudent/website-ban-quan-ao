const { DataTypes } = require('sequelize');
const { connect } = require('../config/connectDB');

const Cart = connect.define(
    'Cart',
    {
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
        },
        userId: {
            type: DataTypes.UUID,
            allowNull: false,
        },
        productId: {
            type: DataTypes.UUID,
            allowNull: false,
        },
        color: {
            type: DataTypes.STRING,
            allowNull: true, // ví dụ: 'Đen'
        },
        size: {
            type: DataTypes.STRING,
            allowNull: true, // ví dụ: 'XL'
        },
        quantity: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 1,
        },
        nameCounpon: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        email: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        fullName: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        phoneNumber: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        address: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        email: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        idVariants: {
            type: DataTypes.UUID,
            allowNull: false,
        },
        note: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        totalPrice: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
    },
    { tableName: 'carts', timestamps: true },
);

module.exports = Cart;
