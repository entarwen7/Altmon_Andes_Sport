import { Link } from "react-router-dom";
import {
  CheckCircle2,
  PackageCheck,
  ShoppingBag,
  ClipboardList,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { formatCOP } from "../data/product";
import type { CartItem } from "../context/CartContextValue";

export default function PurchaseSuccess() {
  const savedPurchase = sessionStorage.getItem(
    "altmonandes-last-purchase"
  );

  const purchase = savedPurchase ? JSON.parse(savedPurchase) : null;

  return (
    <div className="min-h-screen bg-[#f2ead2]">
      <Navbar />

      <main className="mx-auto max-w-4xl px-5 py-12 lg:py-16">
        <section className="rounded-3xl bg-white p-7 text-center shadow-sm sm:p-12">
          <CheckCircle2
            size={76}
            className="mx-auto text-green-700"
          />

          <p className="mt-6 text-xs font-bold uppercase tracking-widest text-green-800">
            AltmonAndes Sport
          </p>

          <h1 className="mt-3 text-3xl font-extrabold text-green-950 sm:text-4xl">
            ¡Compra confirmada!
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-600">
            Gracias por elegir AltmonAndes Sport. Tu pedido de demostración
            ha sido registrado correctamente.
          </p>

          {purchase ? (
            <div className="mt-9 rounded-2xl bg-[#f8f6ef] p-6 text-left">
              <div className="flex items-center gap-3">
                <ClipboardList size={23} className="text-green-800" />

                <h2 className="text-lg font-extrabold text-green-950">
                  Resumen de la compra
                </h2>
              </div>

              <div className="mt-5 space-y-3 text-sm">
                <p className="text-slate-600">
                  <strong className="text-green-950">Cliente:</strong>{" "}
                  {purchase.customerName}
                </p>

                <p className="text-slate-600">
                  <strong className="text-green-950">Correo:</strong>{" "}
                  {purchase.email}
                </p>

                <p className="text-slate-600">
                  <strong className="text-green-950">Dirección:</strong>{" "}
                  {purchase.address}, {purchase.city}
                </p>

                <p className="text-slate-600">
                  <strong className="text-green-950">Método de pago:</strong>{" "}
                  {purchase.paymentMethod}
                </p>
              </div>

              <div className="my-5 border-t border-slate-200" />

              <h3 className="font-bold text-green-950">
                Productos
              </h3>

              <div className="mt-4 space-y-4">
                {purchase.items.map((item: CartItem) => (
                  <div
                    key={item.product.id}
                    className="flex items-center justify-between gap-4 text-sm"
                  >
                    <span className="text-slate-600">
                      {item.product.name} × {item.quantity}
                    </span>

                    <span className="font-bold text-slate-800">
                      {formatCOP(item.product.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="my-5 border-t border-slate-200" />

              <div className="flex justify-between gap-3">
                <span className="font-bold text-green-950">
                  Total registrado
                </span>

                <span className="text-xl font-black text-green-800">
                  {formatCOP(purchase.total)}
                </span>
              </div>
            </div>
          ) : (
            <div className="mt-8 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
              No hay información de una compra reciente para mostrar.
            </div>
          )}

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/catalogo"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-800 px-6 py-3 text-sm font-bold text-white hover:bg-green-900"
            >
              <ShoppingBag size={18} />
              Seguir comprando
            </Link>

            <Link
              to="/seguimiento"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-green-800 px-6 py-3 text-sm font-bold text-green-800 hover:bg-green-50"
            >
              <PackageCheck size={18} />
              Consultar pedido
            </Link>
          </div>

          <p className="mt-7 text-xs leading-5 text-slate-400">
            Esta confirmación corresponde a una operación demostrativa.
            No representa una transacción financiera real ni un pedido
            registrado en el backend.
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}
