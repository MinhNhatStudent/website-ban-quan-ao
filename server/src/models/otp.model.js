const { DataTypes } = require('sequelize');
const { connect } = require('../config/connectDB');

const otp = connect.define(
    'otps',
    {
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        otp: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        type: {
            type: DataTypes.ENUM('verifyaccount', 'forgotpassword'),
            allowNull: false,
        },
    },
    {
        freezeTableName: true,
    },
);

module.exports = otp;
