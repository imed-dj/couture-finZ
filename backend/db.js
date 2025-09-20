const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    database: 'couture',
    port: 3307,
    waitForConnections: true,
    connectionLimit: 10
});

console.log('✅ Pool MariaDB ready');

module.exports = pool;
