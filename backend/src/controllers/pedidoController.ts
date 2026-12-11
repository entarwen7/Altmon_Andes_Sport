import { Request, Response } from 'express';
import { registrarPedido, consultarPedido } from '../models/pedidoModel';

export const crearPedido = async (req: Request, res: Response) => {
    try {
        const {
            nombre,
            documento,
            correo,
            telefono,
            direccion,
            ciudad,
            metodo,
            productos
        } = req.body;

        if (
            !nombre || !documento || !correo || !telefono ||
            !direccion || !ciudad || !metodo ||
            !Array.isArray(productos) || productos.length === 0
        ) {
            return res.status(400).json({
                mensaje: 'Todos los datos del pedido son obligatorios.'
            });
        }

        for (const producto of productos) {
            if (
                !Number.isInteger(Number(producto.id_producto)) ||
                !Number.isInteger(Number(producto.cantidad)) ||
                Number(producto.cantidad) <= 0
            ) {
                return res.status(400).json({
                    mensaje: 'Los productos del pedido no son válidos.'
                });
            }
        }

        const pedido = await registrarPedido({
            nombre,
            documento,
            correo,
            telefono,
            direccion,
            ciudad,
            metodo,
            productos
        });

        return res.status(201).json({
            mensaje: 'Pedido registrado correctamente.',
            datos: pedido
        });

    } catch (error) {
        console.error('Error al registrar el pedido:', error);

        return res.status(500).json({
            mensaje: 'No fue posible registrar el pedido.'
        });
    }
};

export const obtenerPedido = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'El número de pedido no es válido.'
            });
        }

        const pedido = await consultarPedido(id);

        if (!pedido) {
            return res.status(404).json({
                mensaje: 'No se encontró el pedido.'
            });
        }

        return res.status(200).json({
            mensaje: 'Pedido consultado correctamente.',
            datos: pedido
        });

    } catch (error) {
        console.error('Error al consultar el pedido:', error);

        return res.status(500).json({
            mensaje: 'No fue posible consultar el pedido.'
        });
    }
};