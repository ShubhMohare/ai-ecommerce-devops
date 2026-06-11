import { Route, BrowserRouter as Router, Routes } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import MainContent from "./components/MainContent";
import ProductDetail from "./components/ProductDetail";
import Payment from "./components/Payment";
import TopSellers from "./components/TopSellers";
import PopularBlogs from "./components/PopularBlogs";

function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen">
      <Sidebar />

      <div className="rounded w-full flex justify-between flex-wrap">
        {children}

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
          <Route path="/" element={<MainContent />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/payment" element={<Payment />} />
        </Routes>
      </MainLayout>
    </Router>
  );
}

export default App;
