const { DataTypes } = require('sequelize'); const sequelize = require('../config/database');
module.exports = sequelize.define('Comment', { id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true }, content: { type: DataTypes.STRING(1000), allowNull: false } }, { tableName: 'comments', underscored: true });
