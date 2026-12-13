"use client";

import { useStore } from "@/lib/store-context";
import Header from "./Header";
import Hero from "./Hero";
import CategoryGrid from "./CategoryGrid";
import ProductGrid from "./ProductGrid";
import WhySection from "./WhySection";
import Newsletter from "./Newsletter";
import Footer from "./Footer";
import WhatsAppButton from "./WhatsAppButton";
import CartDrawer from "./CartDrawer";
import CheckoutModal from "./CheckoutModal";
import ProductDetails from "./ProductDetails";

export default function Storefront() {
  const { toast } = useStore();
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main>
        <Hero />
        <CategoryGrid />
        <ProductGrid />
        <WhySection />
        <Newsletter />
      </main>
      <Footer />
      <WhatsAppButton />
      <CartDrawer />
      <CheckoutModal />
      <ProductDetails />
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] bg-gray-900 text-white text-sm font-semibold px-5 py-3 rounded-full shadow-2xl animate-toast-in max-w-[90vw] text-center">
          {toast}
        </div>
      )}
    </div>
  );
}
