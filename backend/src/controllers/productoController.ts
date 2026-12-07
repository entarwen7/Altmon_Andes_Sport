import { Request, Response } from 'express';
import { obtenerProductos, crearProducto, actualizarProducto, eliminarProducto } from '../models/productoModel';


function datosProductoValidos(datos: any): boolean {
    return (
        typeof datos.nombre === 'string' &&
        datos.nombre.trim() !== '' &&
        typeof datos.descripcion === 'string' &&
        datos.descripcion.trim() !== '' &&
        Number.isFinite(Number(datos.precio)) &&
        Number(datos.precio) > 0 &&
        typeof datos.marca === 'string' &&
        datos.marca.trim() !== '' &&
        typeof datos.estado === 'string' &&
        datos.estado.trim() !== '' &&
        Number.isInteger(Number(datos.id_categoria)) &&
        Number(datos.id_categoria) > 0
    );
}


export async function listarProductos(req: Request, res: Response) {
    try {
        const productos = await obtenerProductos();

        res.status(200).json({
            mensaje: 'Productos consultados correctamente',
            datos: productos
        });
    } catch (error) {
        console.error('Error al consultar productos:', error);

        res.status(500).json({
            mensaje: 'Error al consultar los productos'
        });
    }
}

export async function registrarProducto(req: Request, res: Response) {
    try {
        const {
            nombre,
            descripcion,
            precio,
            marca,
            talla,
            color,
            estado,
            id_categoria
        } = req.body;

        // Validar los campos obligatorios
        if (!datosProductoValidos(req.body)) {
            res.status(400).json({
                mensaje: 'Los datos del producto son inválidos o están incompletos'
            });
            return;
        }

        const resultado = await crearProducto({
            nombre,
            descripcion,
            precio: Number(precio),
            marca,
            talla,
            color,
            estado,
            id_categoria: Number(id_categoria)
        });

        res.status(201).json({
            mensaje: 'Producto registrado correctamente',
            datos: resultado
        });

    } catch (error) {
        console.error('Error al registrar producto:', error);

        res.status(500).json({
            mensaje: 'Error al registrar el producto'
        });
    }
}


export async function modificarProducto(req: Request, res: Response) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            res.status(400).json({
                mensaje: 'El identificador del producto no es válido'
            });
            return;
        }

        const {
            nombre,
            descripcion,
            precio,
            marca,
            talla,
            color,
            estado,
            id_categoria
        } = req.body;

        if (!datosProductoValidos(req.body)) {
            res.status(400).json({
                mensaje: 'Los datos del producto son inválidos o están incompletos'
            });
            return;
        }

        const resultado = await actualizarProducto(id, {
            nombre,
            descripcion,
            precio: Number(precio),
            marca,
            talla,
            color,
            estado,
            id_categoria: Number(id_categoria)
        });

        const filasAfectadas = (resultado as { affectedRows: number }).affectedRows;

        if (filasAfectadas === 0) {
            res.status(404).json({
                mensaje: 'No se encontró el producto para actualizar'
            });
            return;
        }

        res.status(200).json({
            mensaje: 'Producto actualizado correctamente'
        });

    } catch (error) {
        console.error('Error al actualizar producto:', error);

        res.status(500).json({
            mensaje: 'Error al actualizar el producto'
        });
    }
}


export async function borrarProducto(req: Request, res: Response) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            res.status(400).json({
                mensaje: 'El identificador del producto no es válido'
            });
            return;
        }

        const resultado = await eliminarProducto(id);

        const filasAfectadas = (resultado as { affectedRows: number }).affectedRows;

        if (filasAfectadas === 0) {
            res.status(404).json({
                mensaje: 'No se encontró el producto para eliminar'
            });
            return;
        }

        res.status(200).json({
            mensaje: 'Producto eliminado correctamente'
        });

    } catch (error) {
        console.error('Error al eliminar producto:', error);

        res.status(500).json({
            mensaje: 'Error al eliminar el producto'
        });
    }
}
