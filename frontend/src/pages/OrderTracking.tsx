import { useState } from "react";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock3,
  Headphones,
  MapPin,
  Package,
  PackageCheck,
  Search,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { products, formatCOP } from "../data/product";

interface ProductoPedido {
  id_producto: number;
  nombre: string;
  marca: string;
  talla: string | null;
  color: string | null;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
}

interface Pedido {
  id_pedido: number;
  fecha: string;
  estado: string;
  total: number;
  cliente: {
    nombre: string;
    documento: string;
    correo: string;
    telefono: string;
    direccion: string;
    ciudad: string;
  };
  pago: {
    metodo: string;
    estado: string;
  };
  productos: ProductoPedido[];
}

const steps = [
  {
    title: "Pedido registrado",
    description: "Tu compra fue registrada.",
    icon: CheckCircle2,
  },
  {
    title: "Preparando pedido",
    description: "Los productos están en preparación.",
    icon: Package,
  },
  {
    title: "En camino",
    description: "Pendiente de información de envío.",
    icon: Truck,
  },
  {
    title: "Pedido entregado",
    description: "Pendiente de confirmación.",
    icon: PackageCheck,
  },
];

export default function OrderTracking() {
  const savedPurchase = sessionStorage.getItem(
    "altmonandes-last-purchase"
  );

  const purchase = savedPurchase ? JSON.parse(savedPurchase) : null;

  const [orderNumber, setOrderNumber] = useState(
    purchase?.orderNumber ?? ""
  );
  const [pedido, setPedido] = useState<Pedido | null>(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");

  const handleSearch = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const codigo = orderNumber.trim().toUpperCase();
    const coincidencia = codigo.match(/^AMS-\d{4}-(\d+)$/);

    setSearched(true);
    setPedido(null);

    if (!coincidencia) {
      setNotice("Ingresa un número de pedido válido. Ejemplo: AMS-2026-1.");
      return;
    }

    setLoading(true);
    setNotice("");

    try {
      const idPedido = Number(coincidencia[1]);

      const response = await fetch(
        `http://localhost:3000/api/pedidos/${idPedido}`
      );

      const resultado = await response.json();

      if (!response.ok) {
        throw new Error(resultado.mensaje || "No se encontró el pedido.");
      }

      setPedido(resultado.datos);
      setNotice("Pedido consultado correctamente.");
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : "No fue posible consultar el pedido."
      );
    } finally {
      setLoading(false);
    }
  };

  const fechaPedido = pedido
    ? new Date(
        `${String(pedido.fecha).slice(0, 10)}T12:00:00`
      ).toLocaleDateString("es-CO")
    : "";

  const currentStep = pedido
    ? pedido.estado.toLowerCase() === "entregado"
      ? 3
      : pedido.estado.toLowerCase() === "en camino"
        ? 2
        : pedido.estado.toLowerCase() === "en preparación"
          ? 1
          : 0
    : 0;

  return (
    <div className="min-h-screen bg-[#f2ead2] text-slate-700">
      <Navbar />

      <main className="mx-auto max-w-6xl px-5 py-8 sm:py-10">
        <Link
          to="/catalogo"
          className="inline-flex items-center gap-2 text-sm font-semibold text-green-800 hover:underline"
        >
          <ArrowLeft size={17} /> Volver a la tienda
        </Link>

        <div className="mt-6">
          <p className="text-xs font-bold uppercase tracking-[2px] text-green-800">
            AltmonAndes Sport · Mi cuenta
          </p>

          <h1 className="mt-2 text-3xl font-extrabold text-green-950 sm:text-4xl">
            Seguimiento de tu pedido
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Consulta el estado de tu compra y revisa la información de entrega
            desde un solo lugar.
          </p>
        </div>

        <section className="mt-7 rounded-2xl border border-white bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-[#e5f1e2] p-3 text-green-800">
              <Search size={21} />
            </div>
            <div>
              <h2 className="font-extrabold text-green-950">
                Consulta tu pedido
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Introduce el número de referencia de tu compra.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSearch}
            className="mt-5 flex flex-col gap-3 sm:flex-row"
          >
            <input
              value={orderNumber}
              onChange={(event) => {
                setOrderNumber(event.target.value);
                setNotice("");
                setPedido(null);
              }}
              placeholder="Ej. AMS-2026-1"
              className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-green-700"
            />

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl bg-green-800 px-6 py-3 text-sm font-bold text-white hover:bg-green-900 disabled:opacity-60"
            >
              <Search size={17} />
              {loading ? "Consultando..." : "Consultar pedido"}
            </button>
          </form>

          {searched && notice && (
            <p
              role="status"
              className={`mt-3 rounded-lg p-3 text-sm ${
                pedido
                  ? "bg-green-50 text-green-800"
                  : "bg-amber-50 text-amber-800"
              }`}
            >
              {notice}
            </p>
          )}
        </section>

        {pedido && (
          <>
            <section className="mt-6 overflow-hidden rounded-2xl border border-white bg-white shadow-sm">
              <div className="flex flex-col justify-between gap-4 bg-gradient-to-r from-[#123f29] to-[#286541] p-5 text-white sm:flex-row sm:items-center sm:p-7">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-green-200">
                    Número de pedido
                  </p>
                  <h2 className="mt-2 text-2xl font-extrabold">
                    AMS-{new Date().getFullYear()}-{pedido.id_pedido}
                  </h2>
                  <p className="mt-2 text-sm text-white/75">
                    Realizado el {fechaPedido}
                  </p>
                </div>

                <div className="self-start rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold sm:self-center">
                  <span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#d5e6b7]" />
                  {pedido.estado}
                </div>
              </div>

              <div className="p-5 sm:p-8">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-green-800">
                      Estado del pedido
                    </p>
                    <h2 className="mt-2 text-xl font-extrabold text-green-950 sm:text-2xl">
                      {pedido.estado}
                    </h2>
                  </div>
                  <p className="text-xs text-slate-500">
                    Estado registrado en la base de datos
                  </p>
                </div>

                <div className="mt-8 grid grid-cols-4">
                  {steps.map((step, index) => {
                    const Icon = step.icon;
                    const completed = index < currentStep;
                    const active = index === currentStep;

                    return (
                      <div key={step.title} className="relative">
                        {index < steps.length - 1 && (
                          <div
                            className={`absolute left-1/2 top-5 h-1 w-full ${
                              index < currentStep
                                ? "bg-green-700"
                                : "bg-slate-200"
                            }`}
                          />
                        )}

                        <div className="relative flex flex-col items-center px-1 text-center">
                          <div
                            className={`z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 ${
                              completed
                                ? "border-green-800 bg-green-800 text-white"
                                : active
                                  ? "border-green-800 bg-[#e5f1e2] text-green-900"
                                  : "border-slate-200 bg-white text-slate-400"
                            }`}
                          >
                            {completed ? <Check size={19} /> : <Icon size={18} />}
                          </div>

                          <p
                            className={`mt-3 text-xs font-bold sm:text-sm ${
                              completed || active
                                ? "text-green-950"
                                : "text-slate-400"
                            }`}
                          >
                            {step.title}
                          </p>

                          <p className="mt-1 hidden max-w-36 text-xs leading-5 text-slate-500 sm:block">
                            {step.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-8 rounded-xl border border-[#e4ddca] bg-[#faf8f0] p-4 sm:p-5">
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-white p-2.5 text-green-800 shadow-sm">
                      <Clock3 size={21} />
                    </div>
                    <div>
                      <h3 className="font-bold text-green-950">
                        ¿Qué sucede ahora?
                      </h3>
                      <p className="mt-1 text-sm leading-6 text-slate-600">
                        El estado actual de tu pedido es {pedido.estado}.
                        La información de envío se actualizará cuando esté
                        disponible.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <div className="mt-6 grid gap-6 lg:grid-cols-5">
              <section className="rounded-2xl border border-white bg-white p-5 shadow-sm sm:p-6 lg:col-span-3">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-[#e5f1e2] p-3 text-green-800">
                    <ShoppingBag size={21} />
                  </div>
                  <div>
                    <h2 className="font-extrabold text-green-950">
                      Resumen de la compra
                    </h2>
                    <p className="text-xs text-slate-500">
                      {pedido.productos.length} productos en este pedido
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-5">
                  {pedido.productos.map((item) => {
                    const productoLocal = products.find(
                      (product) =>
                        Number(product.id) === Number(item.id_producto)
                    );

                    return (
                      <div
                        key={item.id_producto}
                        className="flex gap-4 border-b border-slate-100 pb-5"
                      >
                        {productoLocal && (
                          <img
                            src={productoLocal.image}
                            alt={item.nombre}
                            className="h-24 w-24 rounded-xl bg-slate-100 object-cover sm:h-28 sm:w-28"
                          />
                        )}

                        <div className="min-w-0 flex-1">
                          <h3 className="font-bold text-slate-800">
                            {item.nombre}
                          </h3>

                          <p className="mt-1 text-xs text-slate-500">
                            {item.marca}
                            {item.talla ? ` · Talla: ${item.talla}` : ""}
                            {item.color ? ` · Color: ${item.color}` : ""}
                          </p>

                          <p className="mt-2 text-sm text-slate-500">
                            Cantidad: {item.cantidad}
                          </p>

                          <p className="mt-2 text-sm text-slate-500">
                            Precio unitario: {formatCOP(item.precio_unitario)}
                          </p>

                          <p className="mt-2 text-sm font-extrabold text-green-800">
                            Subtotal: {formatCOP(item.subtotal)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-3 pt-4 text-sm">
                  <div className="flex justify-between gap-3">
                    <span className="text-slate-500">Subtotal</span>
                    <span className="font-semibold">
                      {formatCOP(pedido.total)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-slate-500">Envío</span>
                    <span className="font-semibold">Por confirmar</span>
                  </div>

                  <div className="flex justify-between gap-3 border-t border-slate-100 pt-4">
                    <span className="font-bold text-slate-800">Total</span>
                    <span className="text-lg font-extrabold text-green-800">
                      {formatCOP(pedido.total)}
                    </span>
                  </div>
                </div>
              </section>

              <section className="space-y-6 lg:col-span-2">
                <div className="rounded-2xl border border-white bg-white p-5 shadow-sm sm:p-6">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-[#e5f1e2] p-3 text-green-800">
                      <MapPin size={21} />
                    </div>
                    <h2 className="font-extrabold text-green-950">
                      Datos de entrega
                    </h2>
                  </div>

                  <p className="mt-5 text-sm font-bold text-slate-800">
                    {pedido.cliente.nombre}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    {pedido.cliente.direccion}
                    <br />
                    {pedido.cliente.ciudad}
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    {pedido.cliente.telefono}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {pedido.cliente.correo}
                  </p>
                </div>

                <div className="rounded-2xl border border-white bg-white p-5 shadow-sm sm:p-6">
                  <h2 className="font-extrabold text-green-950">
                    Información de pago
                  </h2>
                  <p className="mt-3 text-sm text-slate-600">
                    {pedido.pago.metodo}
                  </p>
                  <p className="mt-2 text-xs text-slate-400">
                    Estado del pago: {pedido.pago.estado}
                  </p>

                  <button
                    onClick={() =>
                      setNotice(
                        "El centro de ayuda estará disponible en una etapa posterior."
                      )
                    }
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-green-700 px-4 py-3 text-sm font-bold text-green-800 hover:bg-green-50"
                  >
                    <Headphones size={18} /> Necesito ayuda
                  </button>
                </div>
              </section>
            </div>

            <div className="mt-7 flex items-start gap-3 rounded-xl border border-[#e5dcc4] bg-white/60 p-4 text-xs leading-5 text-slate-500">
              <PackageCheck size={19} className="mt-0.5 shrink-0 text-green-800" />
              <p>
                Los datos del pedido y del pago se consultan desde la base de
                datos. Las actualizaciones de transporte y entrega todavía no
                están conectadas.
              </p>
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
