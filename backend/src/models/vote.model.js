const { DataTypes } = require('sequelize'); const sequelize = require('../config/database');
module.exports = sequelize.define('Vote', { id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true } }, { tableName: 'votes', underscored: true, indexes: [{ unique: true, fields: ['user_id','report_id'] }] });
