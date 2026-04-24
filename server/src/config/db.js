const mysql = require('mysql2/promise')
const dbConfig = require('./database')

let pool = null

const getPool = () => {
  if (!pool) {
    pool = mysql.createPool({
      host: dbConfig.database.host,
      user: dbConfig.database.user,
      password: dbConfig.database.password,
      database: dbConfig.database.database,
      port: dbConfig.database.port,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    })
  }
  return pool
}

const query = async (sql, params = []) => {
  const pool = getPool()
  const [results] = await pool.query(sql, params)
  return results
}

module.exports = {
  getPool,
  query
}
