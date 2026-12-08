const { DataTypes } = require('sequelize'); const sequelize = require('../config/database');
module.exports = sequelize.define('ReportImage', { id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true }, url: { type: DataTypes.STRING(1000), allowNull: false }, storageKey: DataTypes.STRING(500) }, { tableName: 'report_images', underscored: true });
