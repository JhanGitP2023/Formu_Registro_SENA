// --- 1. Importaciones ---
const express = require('express');
const bcrypt = require('bcrypt');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const { getConnection, sql } = require('./config/conexion');

const app = express();
const saltRounds = 10;

// --- 2. Middlewares ---
app.use(cors());
app.use(bodyParser.json());

// Sirve los archivos estáticos desde la carpeta "public"
app.use(express.static(path.join(__dirname, '../public')));

// --- 3. Conexión Inicial de Prueba ---
// IMPORTANTE: mssql maneja un pool global. Al llamar a getConnection() 
// al inicio, dejamos la conexión lista para ser usada en cualquier ruta.
getConnection()
    .then(() => console.log('✅ ¡Conexión exitosa a SQL Server!'))
    .catch(err => console.error('❌ No se pudo conectar a la base de datos:', err.message));

// --- 4. Rutas ---

// Ruta para procesar el registro
app.post('/registrar', async (req, res) => {
    const { nombres, apellidos, edad, email, genero, password } = req.body;

    // Validación básica de entrada
    if (!nombres || !email || !password) {
        return res.status(400).json({ success: false, message: "Faltan campos obligatorios." });
    }

    try {
        // 1. Encriptar la contraseña
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // 2. Usar la instancia global de sql (requiere que getConnection() se haya ejecutado con éxito)
        const request = new sql.Request(); 
        
        // 3. Ejecutar procedimiento almacenado
        const result = await request
            .input('pNombres', sql.NVarChar, nombres)
            .input('pApellidos', sql.NVarChar, apellidos)
            .input('pEdad', sql.Int, edad)
            .input('pEmail', sql.NVarChar, email)
            .input('pGenero', sql.NVarChar, genero)
            .input('pPassword', sql.NVarChar, hashedPassword) 
            .execute('sp_RegistrarUsuario');

        // 4. Procesar respuesta del Procedimiento Almacenado
        const respuesta = result.recordset[0];
        
        if (respuesta && respuesta.Resultado === 1) {
            res.status(200).json({ success: true, message: "Usuario registrado con éxito." });
        } else {
            res.status(400).json({ 
                success: false, 
                message: respuesta ? respuesta.Mensaje : "Error inesperado en la base de datos." 
            });
        }

    } catch (err) {
        console.error("Error en el registro:", err);
        res.status(500).json({ success: false, message: "Error interno del servidor." });
    }
});

// --- 5. Iniciar Servidor ---
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor activo en: http://localhost:${PORT}`);
});