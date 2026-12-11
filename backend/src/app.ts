import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import productoRoutes from './routes/productoRoutes';
import pedidoRoutes from './routes/pedidoRoutes';

const app = express();

// Configuración de middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Rutas de productos
app.use('/api/productos', productoRoutes);

// Rutas de pedidos
app.use('/api/pedidos', pedidoRoutes);

// Ruta inicial para comprobar el funcionamiento
app.get('/', (req, res) => {
    res.json({
        mensaje: 'API de AltmonAndes Sport funcionando correctamente'
    });
});

export default app;
