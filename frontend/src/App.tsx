import { Route, BrowserRouter as Router, Routes } from "react-router-dom";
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

  if (isRestoring) {
    return (
      <div className="flex h-screen items-center justify-center">
        <span className="text-gray-500">Loading...</span>
      </div>
    );
  }

  return (
    <div className="flex h-screen justify-center">
      <div className="rounded w-full flex justify-left ">
        <Sidebar />
        <div className="items-center">{children}</div>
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
              <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
              <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />
              <Route path="/admin" element={<RequireAdmin><Admin /></RequireAdmin>} />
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
