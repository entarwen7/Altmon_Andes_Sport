const API_URL = "http://localhost:3000/api/productos";

export interface ProductoAPI {
  id_producto: number;
  nombre: string;
  descripcion: string;
  precio: number | string;
  marca: string;
  talla: string | null;
  color: string | null;
  estado: string;
  id_categoria: number;
}

interface RespuestaProductos {
  mensaje: string;
  datos: ProductoAPI[];
}

// Consultar productos
export async function obtenerProductos(): Promise<ProductoAPI[]> {
  const respuesta = await fetch(API_URL);

  if (!respuesta.ok) {
    throw new Error("No fue posible consultar los productos.");
  }

  const resultado: RespuestaProductos = await respuesta.json();

  return resultado.datos;
}


interface NuevoProducto {
  nombre: string;
  descripcion: string;
  precio: number;
  marca: string;
  talla: string;
  color: string;
  estado: string;
  id_categoria: number;
}

// Registrar un producto
export async function registrarProducto(producto: NuevoProducto): Promise<void> {
  const respuesta = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(producto),
  });

  if (!respuesta.ok) {
    throw new Error("No fue posible registrar el producto.");
  }
}

// Actualizar un producto
export async function actualizarProducto(
  id: number,
  producto: NuevoProducto
): Promise<void> {
  const respuesta = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(producto),
  });

  if (!respuesta.ok) {
    throw new Error("No fue posible actualizar el producto.");
  }
}

// Eliminar un producto
export async function eliminarProducto(id: number): Promise<void> {
  const respuesta = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
  });

  if (!respuesta.ok) {
    throw new Error("No fue posible eliminar el producto.");
  }
}