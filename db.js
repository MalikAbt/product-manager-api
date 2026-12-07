// db.js
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    // Lis la variavle du env
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  decimalNumbers: true   // renvoie les decimals sous forme de nombres
});

module.exports = pool;