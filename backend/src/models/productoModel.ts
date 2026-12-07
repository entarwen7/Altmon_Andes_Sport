import conexion from '../config/database';

export async function obtenerProductos() {
    const [productos] = await conexion.query(
        `SELECT
            id_producto,
            nombre,
            descripcion,
            precio,
            marca,
            talla,
            color,
            estado,
            id_categoria
        FROM producto`
    );

    return productos;
}


export async function crearProducto(producto: {
    nombre: string;
    descripcion: string;
    precio: number;
    marca: string;
    talla?: string;
    color?: string;
    estado: string;
    id_categoria: number;
}) {
    const [resultado] = await conexion.execute(
        `INSERT INTO producto
        (nombre, descripcion, precio, marca, talla, color, estado, id_categoria)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            producto.nombre,
            producto.descripcion,
            producto.precio,
            producto.marca,
            producto.talla ?? null,
            producto.color ?? null,
            producto.estado,
            producto.id_categoria
        ]
    );

    return resultado;
}


export async function actualizarProducto(
    id: number,
    producto: {
        nombre: string;
        descripcion: string;
        precio: number;
        marca: string;
        talla?: string;
        color?: string;
        estado: string;
        id_categoria: number;
    }
) {
    const [resultado] = await conexion.execute(
        `UPDATE producto
        SET nombre = ?,
            descripcion = ?,
            precio = ?,
            marca = ?,
            talla = ?,
            color = ?,
            estado = ?,
            id_categoria = ?
        WHERE id_producto = ?`,
        [
            producto.nombre,
            producto.descripcion,
            producto.precio,
            producto.marca,
            producto.talla ?? null,
            producto.color ?? null,
            producto.estado,
            producto.id_categoria,
            id
        ]
    );

    return resultado;
}


export async function eliminarProducto(id: number) {
    const [resultado] = await conexion.execute(
        'DELETE FROM producto WHERE id_producto = ?',
        [id]
    );

    return resultado;
}
