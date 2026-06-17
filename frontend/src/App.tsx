import { Route, BrowserRouter as Router, Routes } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import ProductDetail from "./components/ProductDetail";
import Payment from "./components/Payment";
import TopSellers from "./components/TopSellers";
import PopularBlogs from "./components/PopularBlogs";
import Home from "./pages/Home/Home";
import Register from "./pages/Register/Register";
import Login from "./pages/Login/Login";
import Admin from "./pages/Admin/Admin";
import { AuthProvider } from "./contexts/AuthContext";
import { CartProvider } from "./contexts/CartContext";
import CartDrawer from "./components/CartDrawer";
import useAuth from "./contexts/useAuth";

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
      <div className="rounded w-full flex justify-between ">
        <Sidebar />
        <div className="items-center">{children}</div>

        <div>
          <TopSellers />
          <PopularBlogs />
        </div>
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
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/t" element={<Payment />} />
            </Routes>
            <CartDrawer />
          </MainLayout>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
