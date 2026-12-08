const { DataTypes } = require('sequelize'); const sequelize = require('../config/database');
module.exports = sequelize.define('Report', {
 id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
 title: { type: DataTypes.STRING(140), allowNull: false }, description: { type: DataTypes.TEXT, allowNull: false },
 status: { type: DataTypes.ENUM('OPEN','UNDER_REVIEW','IN_PROGRESS','RESOLVED','REOPENED'), defaultValue: 'OPEN', allowNull: false },
 priority: { type: DataTypes.INTEGER, defaultValue: 0 }, address: DataTypes.STRING(255),
 latitude: { type: DataTypes.DECIMAL(10,7), allowNull: false }, longitude: { type: DataTypes.DECIMAL(10,7), allowNull: false },
 location: { type: DataTypes.GEOMETRY('POINT',4326), allowNull: true },
 resolvedAt: DataTypes.DATE
}, { tableName: 'reports', underscored: true, indexes: [{ fields: ['status'] }, { fields: ['category_id'] }, { fields: ['created_at'] }] });
