const { DataTypes } = require('sequelize'); const sequelize = require('../config/database');
module.exports = sequelize.define('Category', { id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true }, name: { type: DataTypes.STRING(60), allowNull: false, unique: true }, description: DataTypes.STRING(255) }, { tableName: 'categories', underscored: true });
