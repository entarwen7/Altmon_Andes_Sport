import conexion from '../config/database';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import { ResultSetHeader, RowDataPacket } from 'mysql2';

interface ProductoPedido {
    id_producto: number;
    cantidad: number;
}

interface DatosPedido {
    nombre: string;
    documento: string;
    correo: string;
    telefono: string;
    direccion: string;
    ciudad: string;
    metodo: string;
    productos: ProductoPedido[];
}

export const registrarPedido = async (datos: DatosPedido) => {
    const connection = await conexion.getConnection();

    try {
        await connection.beginTransaction();

        // Buscar si el cliente ya está registrado.
        const [clientes] = await connection.execute<RowDataPacket[]>(
            'SELECT id_cliente FROM cliente WHERE documento = ?',
            [datos.documento]
        );

        let idCliente: number;

        if (clientes.length > 0) {
            idCliente = clientes[0].id_cliente;

            await connection.execute(
                `UPDATE cliente
                 SET nombre = ?, correo = ?, direccion = ?, telefono = ?, ciudad = ?
                 WHERE id_cliente = ?`,
                [
                    datos.nombre,
                    datos.correo,
                    datos.direccion,
                    datos.telefono,
                    datos.ciudad,
                    idCliente
                ]
            );
        } else {
            // Crear usuario para asociarlo al nuevo cliente.
            const claveTemporal = randomBytes(32).toString('hex');
            const passwordHash = await bcrypt.hash(claveTemporal, 10);

            const [usuario] = await connection.execute<ResultSetHeader>(
                `INSERT INTO usuario
                 (nombre, correo, password_hash, rol, estado, fecha_registro)
                 VALUES (?, ?, ?, 'cliente', 'activo', NOW())`,
                [datos.nombre, datos.correo, passwordHash]
            );

            const [cliente] = await connection.execute<ResultSetHeader>(
                `INSERT INTO cliente
                 (nombre, documento, correo, direccion, telefono, ciudad, id_usuario)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    datos.nombre,
                    datos.documento,
                    datos.correo,
                    datos.direccion,
                    datos.telefono,
                    datos.ciudad,
                    usuario.insertId
                ]
            );

            idCliente = cliente.insertId;
        }

        // Consultar los precios directamente desde la base de datos.
        let total = 0;
        const productosPedido: {
            id_producto: number;
            cantidad: number;
            precio: number;
            subtotal: number;
        }[] = [];

        for (const producto of datos.productos) {
            const [resultados] = await connection.execute<RowDataPacket[]>(
                'SELECT id_producto, precio FROM producto WHERE id_producto = ?',
                [producto.id_producto]
            );

            if (resultados.length === 0) {
                throw new Error(`No se encontró el producto ${producto.id_producto}`);
            }

            const precio = Number(resultados[0].precio);
            const subtotal = precio * producto.cantidad;

            total += subtotal;

            productosPedido.push({
                id_producto: producto.id_producto,
                cantidad: producto.cantidad,
                precio,
                subtotal
            });
        }

        // Registrar el pedido.
        const [pedido] = await connection.execute<ResultSetHeader>(
            `INSERT INTO pedido (fecha, estado, total, id_cliente)
             VALUES (CURDATE(), 'Pendiente', ?, ?)`,
            [total, idCliente]
        );

        // Registrar los productos del pedido.
        for (const producto of productosPedido) {
            await connection.execute(
                `INSERT INTO detalle_pedido
                 (cantidad, precio_unitario, subtotal, id_pedido, id_producto)
                 VALUES (?, ?, ?, ?, ?)`,
                [
                    producto.cantidad,
                    producto.precio,
                    producto.subtotal,
                    pedido.insertId,
                    producto.id_producto
                ]
            );
        }

        // Registrar el pago como pendiente de confirmación.
        await connection.execute(
            `INSERT INTO pago (fecha, metodo, estado, valor, id_pedido)
             VALUES (CURDATE(), ?, 'Pendiente', ?, ?)`,
            [datos.metodo, total, pedido.insertId]
        );

        await connection.commit();

        return {
            id_pedido: pedido.insertId,
            total,
            estado: 'Pendiente'
        };

    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};
export const consultarPedido = async (id: number) => {
    const [filas] = await conexion.execute<RowDataPacket[]>(
        `SELECT
            p.id_pedido,
            p.fecha,
            p.estado,
            p.total,
            c.nombre AS cliente,
            c.documento,
            c.correo,
            c.telefono,
            c.direccion,
            c.ciudad,
            pa.metodo,
            pa.estado AS estado_pago,
            dp.cantidad,
            dp.precio_unitario,
            dp.subtotal,
            pr.id_producto,
            pr.nombre AS producto,
            pr.marca,
            pr.talla,
            pr.color
        FROM pedido p
        INNER JOIN cliente c ON p.id_cliente = c.id_cliente
        LEFT JOIN pago pa ON p.id_pedido = pa.id_pedido
        INNER JOIN detalle_pedido dp ON p.id_pedido = dp.id_pedido
        INNER JOIN producto pr ON dp.id_producto = pr.id_producto
        WHERE p.id_pedido = ?
        ORDER BY dp.id_detalle_pedido`,
        [id]
    );

    if (filas.length === 0) {
        return null;
    }

    const pedido = filas[0];

    return {
        id_pedido: pedido.id_pedido,
        fecha: pedido.fecha,
        estado: pedido.estado,
        total: Number(pedido.total),
        cliente: {
            nombre: pedido.cliente,
            documento: pedido.documento,
            correo: pedido.correo,
            telefono: pedido.telefono,
            direccion: pedido.direccion,
            ciudad: pedido.ciudad
        },
        pago: {
            metodo: pedido.metodo,
            estado: pedido.estado_pago
        },
        productos: filas.map((fila) => ({
            id_producto: fila.id_producto,
            nombre: fila.producto,
            marca: fila.marca,
            talla: fila.talla,
            color: fila.color,
            cantidad: fila.cantidad,
            precio_unitario: Number(fila.precio_unitario),
            subtotal: Number(fila.subtotal)
        }))
    };
};