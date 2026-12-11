
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    CreditCard,
    MapPin,
    PackageCheck,
    ShoppingBag,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { formatCOP } from "../data/product";
import { useCart } from "../context/useCart";

export default function Payment() {
    const { items, totalItems, totalPrice, clearCart } = useCart();
    const navigate = useNavigate();

    const [customerName, setCustomerName] = useState("");
    const [document, setDocument] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState("");
    const [city, setCity] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("transferencia");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleConfirmPurchase = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();
        setError("");

        if (
            !customerName.trim() ||
            !document.trim() ||
            !email.trim() ||
            !phone.trim() ||
            !address.trim() ||
            !city.trim()
        ) {
            setError("Completa todos los campos para continuar.");
            return;
        }

        if (items.length === 0) {
            setError("No tienes productos en el carrito.");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch("http://localhost:3000/api/pedidos", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    nombre: customerName,
                    documento: document,
                    correo: email,
                    telefono: phone,
                    direccion: address,
                    ciudad: city,
                    metodo: paymentMethod,
                    productos: items.map(({ product, quantity }) => ({
                        id_producto: Number(product.id),
                        cantidad: quantity,
                    })),
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.mensaje || "No fue posible registrar el pedido.");
            }

            const orderNumber = `AMS-${new Date().getFullYear()}-${result.datos.id_pedido}`;

            const purchase = {
                customerName,
                document,
                email,
                phone,
                address,
                city,
                paymentMethod,
                items,
                orderNumber,
                id_pedido: result.datos.id_pedido,
                total: result.datos.total,
                estado: result.datos.estado,
                date: new Date().toISOString(),
            };

            sessionStorage.setItem(
                "altmonandes-last-purchase",
                JSON.stringify(purchase)
            );

            clearCart();
            navigate("/compra-exitosa");
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Ocurrió un error al registrar la compra."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f2ead2]">
            <Navbar />

            <main className="mx-auto max-w-7xl px-5 py-8 lg:py-10">
                <Link
                    to="/carrito"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-green-800 hover:underline"
                >
                    <ArrowLeft size={17} />
                    Volver al carrito
                </Link>

                <div className="mt-7">
                    <p className="text-xs font-bold uppercase tracking-widest text-green-800">
                        Finalizar compra
                    </p>

                    <h1 className="mt-2 text-3xl font-extrabold text-green-950 sm:text-4xl">
                        Método de pago
                    </h1>

                    <p className="mt-2 text-sm text-slate-600">
                        Completa tus datos y revisa el pedido antes de confirmar.
                    </p>
                </div>

                {items.length === 0 ? (
                    <section className="mt-8 rounded-3xl bg-white px-6 py-16 text-center shadow-sm">
                        <ShoppingBag size={48} className="mx-auto text-green-800" />

                        <h2 className="mt-5 text-2xl font-bold text-green-950">
                            No tienes productos para pagar
                        </h2>

                        <p className="mt-3 text-sm text-slate-500">
                            Agrega productos al carrito antes de continuar.
                        </p>

                        <Link
                            to="/catalogo"
                            className="mt-7 inline-flex rounded-lg bg-green-800 px-6 py-3 text-sm font-bold text-white hover:bg-green-900"
                        >
                            Ir al catálogo
                        </Link>
                    </section>
                ) : (
                    <form
                        onSubmit={handleConfirmPurchase}
                        className="mt-8 grid items-start gap-7 lg:grid-cols-[1fr_380px]"
                    >
                        <div className="space-y-6">
                            <section className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
                                <div className="flex items-center gap-3">
                                    <MapPin className="text-green-800" size={23} />
                                    <h2 className="text-xl font-extrabold text-green-950">
                                        Datos de entrega
                                    </h2>
                                </div>

                                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                                    <div className="sm:col-span-2">
                                        <label className="text-sm font-semibold text-slate-700">
                                            Nombre completo
                                        </label>
                                        <input
                                            type="text"
                                            value={customerName}
                                            onChange={(e) => setCustomerName(e.target.value)}
                                            placeholder="Ingresa tu nombre"
                                            required
                                            className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-green-700"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-sm font-semibold text-slate-700">
                                            Documento
                                        </label>
                                        <input
                                            type="text"
                                            value={document}
                                            onChange={(e) => setDocument(e.target.value)}
                                            placeholder="Número de documento"
                                            required
                                            className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-green-700"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-sm font-semibold text-slate-700">
                                            Correo electrónico
                                        </label>
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="correo@ejemplo.com"
                                            required
                                            className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-green-700"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-sm font-semibold text-slate-700">
                                            Teléfono
                                        </label>
                                        <input
                                            type="tel"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            placeholder="Número de contacto"
                                            required
                                            className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-green-700"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-sm font-semibold text-slate-700">
                                            Dirección
                                        </label>
                                        <input
                                            type="text"
                                            value={address}
                                            onChange={(e) => setAddress(e.target.value)}
                                            placeholder="Dirección de entrega"
                                            required
                                            className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-green-700"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-sm font-semibold text-slate-700">
                                            Ciudad
                                        </label>
                                        <input
                                            type="text"
                                            value={city}
                                            onChange={(e) => setCity(e.target.value)}
                                            placeholder="Ciudad de entrega"
                                            required
                                            className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-green-700"
                                        />
                                    </div>
                                </div>
                            </section>

                            <section className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
                                <div className="flex items-center gap-3">
                                    <CreditCard className="text-green-800" size={23} />
                                    <h2 className="text-xl font-extrabold text-green-950">
                                        Selecciona el método de pago
                                    </h2>
                                </div>

                                <div className="mt-6 space-y-3">
                                    {[
                                        {
                                            value: "transferencia",
                                            title: "Transferencia bancaria",
                                            description: "Opción demostrativa.",
                                        },
                                        {
                                            value: "contraentrega",
                                            title: "Pago contra entrega",
                                            description: "Modalidad de pago ilustrativa.",
                                        },
                                        {
                                            value: "tarjeta",
                                            title: "Tarjeta débito o crédito",
                                            description: "Selección visual, sin procesamiento de pagos.",
                                        },
                                    ].map((method) => (
                                        <label
                                            key={method.value}
                                            className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-4 hover:border-green-700"
                                        >
                                            <input
                                                type="radio"
                                                name="paymentMethod"
                                                value={method.value}
                                                checked={paymentMethod === method.value}
                                                onChange={(e) => setPaymentMethod(e.target.value)}
                                                className="accent-green-800"
                                            />
                                            <div>
                                                <p className="font-bold text-green-950">
                                                    {method.title}
                                                </p>
                                                <p className="mt-1 text-xs text-slate-500">
                                                    {method.description}
                                                </p>
                                            </div>
                                        </label>
                                    ))}
                                </div>
                            </section>

                            {error && (
                                <p
                                    role="alert"
                                    className="rounded-lg bg-red-50 p-4 text-sm font-medium text-red-700"
                                >
                                    {error}
                                </p>
                            )}
                        </div>

                        <aside className="rounded-2xl bg-white p-6 shadow-sm lg:sticky lg:top-6">
                            <div className="flex items-center gap-3">
                                <PackageCheck size={23} className="text-green-800" />
                                <h2 className="text-xl font-extrabold text-green-950">
                                    Resumen del pedido
                                </h2>
                            </div>

                            <p className="mt-4 text-sm text-slate-500">
                                {totalItems} unidades seleccionadas
                            </p>

                            <div className="mt-5 space-y-4">
                                {items.map(({ product, quantity }) => (
                                    <div
                                        key={product.id}
                                        className="flex items-center gap-3"
                                    >
                                        <img
                                            src={product.image}
                                            alt={product.name}
                                            className="h-14 w-14 rounded-lg bg-slate-100 object-cover"
                                        />
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-bold text-green-950">
                                                {product.name}
                                            </p>
                                            <p className="mt-1 text-xs text-slate-500">
                                                Cantidad: {quantity}
                                            </p>
                                        </div>
                                        <p className="text-sm font-bold text-slate-700">
                                            {formatCOP(product.price * quantity)}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <div className="my-5 border-t border-slate-200" />

                            <div className="flex justify-between text-sm text-slate-600">
                                <span>Subtotal</span>
                                <span>{formatCOP(totalPrice)}</span>
                            </div>

                            <div className="mt-3 flex justify-between text-sm text-slate-600">
                                <span>Envío</span>
                                <span>Por confirmar</span>
                            </div>

                            <div className="my-5 border-t border-slate-200" />

                            <div className="flex items-center justify-between gap-3">
                                <span className="font-bold text-green-950">Total</span>
                                <span className="text-xl font-black text-green-800">
                                    {formatCOP(totalPrice)}
                                </span>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="mt-7 w-full rounded-lg bg-green-800 px-5 py-3.5 text-sm font-bold text-white hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading ? "Registrando pedido..." : "Confirmar compra"}
                            </button>

                            <p className="mt-4 text-center text-xs leading-5 text-slate-400">
                                Proceso demostrativo. No se realizan cobros ni transacciones reales.
                            </p>
                        </aside>
                    </form>
                )}
            </main>

            <Footer />
        </div>
    );
}

