import dotenv from 'dotenv';
import app from './app';
import conexion from './config/database';

dotenv.config();

const PORT = process.env.PORT || 3000;

// Verificar conexión con MySQL e iniciar el servidor
async function iniciarServidor() {
    try {
        const connection = await conexion.getConnection();

        console.log('Conexión con MySQL establecida correctamente.');

        connection.release();

        app.listen(PORT, () => {
            console.log(`Servidor de AltmonAndes Sport funcionando en http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error('Error al conectar con MySQL:', error);
        process.exit(1);
    }
}

iniciarServidor();
