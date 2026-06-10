import { Route, BrowserRouter as Router, Routes } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import MainContent from "./components/MainContent";
import ProductDetail from "./components/ProductDetail";

function App() {
  return (
    <Router>
      <div className="flex h-screen">
        <Sidebar />

        <div className="rounded w-full flex justify-between flex-wrap">
          <Routes>
            <Route path="/" element={<MainContent />}></Route>
            <Route path="/product/:id" element={<ProductDetail />}></Route>
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
