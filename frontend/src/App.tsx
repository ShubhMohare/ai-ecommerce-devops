import { Route, BrowserRouter as Router, Routes } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import ProductDetail from "./components/ProductDetail";
import Payment from "./components/Payment";
import TopSellers from "./components/TopSellers";
import PopularBlogs from "./components/PopularBlogs";
import Home from "./pages/Home/Home";
import Register from "./pages/Register/Register";
import Login from "./pages/Login/Login";

function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen justify-center">
      <Sidebar />

      <div className="rounded w-full flex justify-between flex-wrap">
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
      <MainLayout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/payment" element={<Payment />} />
        </Routes>
      </MainLayout>
    </Router>
  );
}

export default App;
