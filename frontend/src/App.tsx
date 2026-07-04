import { Route, BrowserRouter as Router, Routes, Link } from "react-router-dom";
import { useState } from "react";
import { useCart } from "./contexts/useCart";
import Sidebar from "./components/Sidebar";
import ProductDetail from "./components/ProductDetail";
import Home from "./pages/Home/Home";
import Register from "./pages/Register/Register";
import Login from "./pages/Login/Login";
import Admin from "./pages/Admin/Admin";
import Payment from "./pages/Payment/Payment";
import { AuthProvider } from "./contexts/authContext";
import { CartProvider } from "./contexts/CartProvider";
import CartPanel from "./components/CartPanel";
import useAuth from "./contexts/useAuth";
import RequireAdmin from "./components/RequireAdmin";
import GuestOnly from "./components/GuestOnly";

function MainLayout({ children }: { children: React.ReactNode }) {
  const { isRestoring } = useAuth();
  const { toggleOpen, items } = useCart();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  if (isRestoring) {
    return (
      <div className="flex h-screen items-center justify-center">
        <span className="text-gray-500">Loading...</span>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-gray-50">
      {/* Mobile header */}
      <header className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 shadow-sm shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="w-8 h-8 flex flex-col justify-center items-center gap-1.5 rounded-md hover:bg-gray-100 transition-colors"
            aria-label="Open menu"
          >
            <span className="w-5 h-0.5 bg-gray-700 rounded-full" />
            <span className="w-5 h-0.5 bg-gray-700 rounded-full" />
            <span className="w-5 h-0.5 bg-gray-700 rounded-full" />
          </button>
          <Link to="/" className="flex items-center gap-2">
            <img src="/logo-full.svg" alt="E-Commerce" className="h-8" />
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleOpen}
            className="relative px-3 py-1.5 bg-cyan-600 text-white rounded-md text-sm font-medium hover:bg-cyan-700 transition-colors"
          >
            Cart
            {items.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center leading-none">
                {items.length}
              </span>
            )}
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          mobileOpen={mobileSidebarOpen}
          onMobileClose={() => setMobileSidebarOpen(false)}
        />
        <main className="flex-1 overflow-y-auto p-4">{children}</main>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <MainLayout>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route
                path="/login"
                element={
                  <GuestOnly>
                    <Login />
                  </GuestOnly>
                }
              />
              <Route
                path="/register"
                element={
                  <GuestOnly>
                    <Register />
                  </GuestOnly>
                }
              />
              <Route
                path="/admin"
                element={
                  <RequireAdmin>
                    <Admin />
                  </RequireAdmin>
                }
              />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/payment" element={<Payment />} />
            </Routes>
            <CartPanel />
          </MainLayout>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
