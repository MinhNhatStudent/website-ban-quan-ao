const { DataTypes } = require('sequelize');
const { connect } = require('../config/connectDB');

const Message = connect.define(
    'message',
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
        sender: {
            type: DataTypes.ENUM('bot', 'user'),
            allowNull: false,
        },
        content: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
    },
    {
        freezeTableName: true,
        timestamps: true, // có sẵn createdAt, updatedAt
    },
);

module.exports = Message;
