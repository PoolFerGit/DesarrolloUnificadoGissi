import mysql from 'mysql2/promise';
import 'dotenv/config';

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

export async function probarConexion() {
let connection;

    try {

        connection = await pool.getConnection();

    } catch (error) {

        console.error('Error al conectar con mysql:', error.code);

        console.error('Detalle:', error.message);

        throw error;

    } finally {

        if (connection) {
            connection.release();
        }

    }
}

export default pool;
