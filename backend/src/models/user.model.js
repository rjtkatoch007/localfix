const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
module.exports = sequelize.define('User', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING(80), allowNull: false },
  email: { type: DataTypes.STRING(160), allowNull: false, unique: true, validate: { isEmail: true } },
  passwordHash: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.ENUM('resident', 'admin'), allowNull: false, defaultValue: 'resident' },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true }
}, { tableName: 'users', underscored: true, defaultScope: { attributes: { exclude: ['passwordHash'] } }, scopes: { withPassword: { attributes: {} } } });
