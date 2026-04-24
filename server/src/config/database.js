module.exports = {
  database: {
    host: 'localhost',
    user: 'root',
    password: '123456789',
    database: 'mental_health',
    port: 3306
  },
  jwt: {
    secret: 'mental-health-secret-key-2024',
    expiresIn: '24h'
  },
  server: {
    port: 3000
  }
}
