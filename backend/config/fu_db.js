/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 数据库连接池配置
 */
const fuPath = require('path');
require('dotenv').config({ path: fuPath.join(__dirname, '..', '.env') });
const fuMysql = require('mysql2/promise');

const fuPool = fuMysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: 3306,
  allowPublicKeyRetrieval: true,
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4'
});

module.exports = fuPool;
