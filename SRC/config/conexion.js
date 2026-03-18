const sql = require('mssql'); // <--- ¡ASEGÚRATE DE QUE ESTA LÍNEA ESTÉ!
require('dotenv').config();

const dbConfig = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: 'localhost', 
    database: process.env.DB_NAME,
    port: 1433, 
    options: {
        // Si usas el puerto 1433, es mejor dejar instanceName comentado
        // instanceName: 'SQLEXPRESS', 
        trustServerCertificate: true,
        encrypt: false
    },
    connectionTimeout: 30000 
};

const getConnection = async () => {
    try {
        // sql.connect crea un pool de conexiones global
        return await sql.connect(dbConfig);
    } catch (error) {
        console.error("❌ Error de conexión en conexion.js: ", error.message);
        throw error;
    }
};

// Exportación correcta para que server.js lo reconozca
module.exports = { sql, getConnection };