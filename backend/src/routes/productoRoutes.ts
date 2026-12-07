import { Router } from 'express';
import {
    listarProductos,
    registrarProducto,
    modificarProducto,
    borrarProducto
} from '../controllers/productoController';

const router = Router();

// Consultar todos los productos
router.get('/', listarProductos);

// Registrar un nuevo producto
router.post('/', registrarProducto);
// Actualizar un producto por su ID
router.put('/:id', modificarProducto);

// Eliminar un producto por su ID
router.delete('/:id', borrarProducto);

export default router;
