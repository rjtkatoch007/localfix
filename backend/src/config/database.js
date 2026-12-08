const { Sequelize } = require("sequelize");
const env = process.env.NODE_ENV || "development";
const url =
  env === "test"
    ? process.env.TEST_DATABASE_URL || process.env.DATABASE_URL
    : process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is required");
const sequelize = new Sequelize(url, {
  dialect: "postgres",
  logging: env === "development" ? false : false,
  dialectOptions:
    process.env.DATABASE_SSL === "true"
      ? { ssl: { require: true, rejectUnauthorized: false } }
      : {},
  pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
});
module.exports = sequelize;
