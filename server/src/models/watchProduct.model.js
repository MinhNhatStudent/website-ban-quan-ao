const { DataTypes } = require('sequelize');
const { connect } = require('../config/connectDB');

const WatchProduct = connect.define(
    'watchProduct',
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
    },
    {
        freezeTableName: true,
        timestamps: true, // có sẵn createdAt, updatedAt
    },
);

module.exports = WatchProduct;
