
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { formatCOP } from "../data/product";
import { useCart } from "../context/useCart";

export default function Cart() {
  const {
    items,
    updateQuantity,
    removeFromCart,
    totalItems,
    totalPrice,
  } = useCart();

  return (
    <div className="min-h-screen bg-[#f2ead2]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-5 py-8 lg:py-10">
        <Link
          to="/catalogo"
          className="inline-flex items-center gap-2 text-sm font-semibold text-green-800 hover:underline"
        >
          <ArrowLeft size={17} />
          Volver al catálogo
        </Link>

        <div className="mt-7">
          <h1 className="text-3xl font-extrabold text-green-950 sm:text-4xl">
            Mi carrito
          </h1>

          <p className="mt-2 text-sm text-slate-600">
            Revisa los productos que seleccionaste antes de continuar con tu compra.
          </p>
        </div>

        {items.length === 0 ? (
          <section className="mt-8 rounded-3xl bg-white px-6 py-16 text-center shadow-sm">
            <ShoppingBag
              size={52}
              className="mx-auto text-green-800"
            />

            <h2 className="mt-5 text-2xl font-bold text-green-950">
              Tu carrito está vacío
            </h2>

            <p className="mt-3 text-sm text-slate-500">
              Explora nuestro catálogo y agrega los productos que te interesan.
            </p>

            <Link
              to="/catalogo"
              className="mt-7 inline-flex rounded-lg bg-green-800 px-6 py-3 text-sm font-bold text-white hover:bg-green-900"
            >
              Ir al catálogo
            </Link>
          </section>
        ) : (
          <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_360px]">
            <section className="space-y-4">
              {items.map(({ product, quantity }) => (
                <article
                  key={product.id}
                  className="flex flex-col gap-5 rounded-2xl bg-white p-4 shadow-sm sm:flex-row sm:items-center"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-36 w-full rounded-xl bg-slate-100 object-cover sm:w-36"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-green-800">
                      {product.category}
                    </p>

                    <h2 className="mt-2 text-lg font-bold text-green-950">
                      {product.name}
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      {product.details}
                    </p>

                    <p className="mt-3 font-extrabold text-green-800">
                      {formatCOP(product.price)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <div className="flex items-center rounded-lg border border-slate-300">
                      <button
                        type="button"
                        aria-label="Disminuir cantidad"
                        disabled={quantity <= 1}
                        onClick={() =>
                          updateQuantity(product.id, quantity - 1)
                        }
                        className="p-2 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Minus size={15} />
                      </button>

                      <span className="min-w-9 text-center text-sm font-bold">
                        {quantity}
                      </span>

                      <button
                        type="button"
                        aria-label="Aumentar cantidad"
                        disabled={quantity >= 10}
                        onClick={() =>
                          updateQuantity(product.id, quantity + 1)
                        }
                        className="p-2 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Plus size={15} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id)}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-red-600 hover:text-red-800"
                    >
                      <Trash2 size={16} />
                      Eliminar
                    </button>

                    <p className="text-sm font-bold text-slate-700">
                      Subtotal: {formatCOP(product.price * quantity)}
                    </p>
                  </div>
                </article>
              ))}
            </section>

            <aside className="rounded-2xl bg-white p-6 shadow-sm lg:sticky lg:top-6">
              <h2 className="text-xl font-extrabold text-green-950">
                Resumen de compra
              </h2>

              <div className="mt-5 flex justify-between text-sm text-slate-600">
                <span>Productos</span>
                <span>{totalItems} unidades</span>
              </div>

              <div className="mt-4 flex justify-between text-sm text-slate-600">
                <span>Envío</span>
                <span>Por confirmar</span>
              </div>

              <div className="my-5 border-t border-slate-200" />

              <div className="flex justify-between gap-3">
                <span className="font-bold text-green-950">
                  Total
                </span>
                <span className="text-xl font-black text-green-800">
                  {formatCOP(totalPrice)}
                </span>
              </div>

              <Link
                to="/pago"
                className="mt-7 flex w-full items-center justify-center rounded-lg bg-green-800 px-5 py-3.5 text-sm font-bold text-white hover:bg-green-900"
              >
                Continuar con la compra
              </Link>

              <Link
                to="/catalogo"
                className="mt-4 block text-center text-sm font-semibold text-green-800 hover:underline"
              >
                Seguir comprando
              </Link>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
