import { useEffect, useState } from "react";
import { useFilter } from "./useFilter";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../contexts/useAuth";
import axios from "axios";
import { useCart } from "../contexts/CartContext";

interface Product {
  category: string;
}

interface FetchResponse {
  products: Product[];
}

const Sidebar = () => {
  const {
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    minPrice,
    setMinPrice,
    maxPrice,
    setMaxPrice,
    setKeyword,
  } = useFilter();

  const { accessToken, setAccessToken } = useAuth();
  const navigate = useNavigate();
  const { toggleOpen, items } = useCart();

  // Decode username from JWT payload (no verification needed client-side)
  const { role, username } = (() => {
    if (!accessToken) return { username: null, role: null };
    try {
      const payload = accessToken.split(".")[1];
      const padded = payload + "=".repeat((4 - (payload.length % 4)) % 4);
      const parsed = JSON.parse(atob(padded));
      return { username: parsed.sub as string, role: parsed.role as string };
    } catch {
      return { username: null, role: null };
    }
  })();

  const handleLogout = async () => {
    try {
      const BASE_URL = import.meta.env.VITE_BACKEND_URL;
      await axios.post(BASE_URL + "/auth/logout", null, {
        withCredentials: true,
      });
    } finally {
      setAccessToken(null);
      navigate("/login");
    }
  };

  const [categories, setCategories] = useState<string[]>([]);
  const [keywords] = useState<string[]>([
    "electronics",
    "clothing",
    "home",
    "books",
    "toys",
    "sports",
  ]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch("http://127.0.0.1:8000/products");
        const data: FetchResponse = await response.json();

        const uniqueCategories = Array.from(
          new Set(data.products.map((product) => product.category))
        );

        setCategories(uniqueCategories);
      } catch (error) {
        console.log("Error fetching categories:", error);
      }
    };

    fetchCategories();
  }, []);

  const handleMinPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setMinPrice(value ? parseFloat(value) : undefined);
  };

  const handleMaxPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setMaxPrice(value ? parseFloat(value) : undefined);
  };

  const handleRadioChangeCategories = (category: string) => {
    setSelectedCategory(category);
  };

  const handleKeywordClick = (keyword: string) => {
    setKeyword(keyword);
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("");
    setMinPrice(undefined);
    setMaxPrice(undefined);
    setKeyword("");
  };

  return (
    <div className="w-82 p-5 h-screen">
      <Link to="/" className="text-2xl font-bold mb-10 mt-4">
        E-Commerce
      </Link>
      <nav className="mb-5">
        {username ? (
          <>
            <span className="p-1 border bg-blue-100 rounded-md font-medium">
              {username}
            </span>
            <button
              onClick={toggleOpen}
              className="ml-2 p-1 border bg-yellow-100 rounded-md"
            >
              Cart ({items.length})
            </button>
            {role === "admin" && (
              <Link
                to="/admin"
                className="ml-2 p-1 border bg-green-200 rounded-md"
              >
                Admin
              </Link>
            )}
            <button
              onClick={handleLogout}
              className="ml-2 p-1 border bg-red-200 rounded-md hover:bg-red-300"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="p-1 border bg-blue-200 rounded-md">
              Login
            </Link>
            <Link
              to="/register"
              className="ml-2 p-1 border bg-blue-200 rounded-md"
            >
              Register
            </Link>
          </>
        )}
      </nav>
      <section>
        <input
          type="text"
          className="border-2 rounded px-2 sm:mb-0"
          placeholder="Search Product"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        <div className="flex justify-center items-center mt-3">
          <input
            type="text"
            className="border-2 mr-2 px-5 py-3 mb-3 w-full"
            placeholder="Min"
            value={minPrice ?? ""}
            onChange={handleMinPriceChange}
          />
          <input
            type="text"
            className="border-2 mr-2 px-5 py-3 mb-3 w-full"
            placeholder="Max"
            value={maxPrice ?? ""}
            onChange={handleMaxPriceChange}
          />
        </div>

        {/* Categories Section */}
        <div className="mb-5">
          <div className="h2 text-xl font-semibold mb-3">Categories</div>
        </div>

        <section>
          {categories.map((category, index) => (
            <label key={index} className="block mb-2">
              <input
                type="radio"
                name="category"
                value={category}
                onChange={() => handleRadioChangeCategories(category)}
                className="mr-2 w-4 h-4"
                checked={selectedCategory === category}
              />
              {category.toUpperCase()}
            </label>
          ))}
        </section>

        {/* Keywords Section */}
        <div className="mb-5 mt-4">
          <h2 className="text-xl font-semibold mb-3">Keywords</h2>
          <div>
            {keywords.map((keyword, index) => (
              <button
                key={index}
                onClick={() => handleKeywordClick(keyword)}
                className="block mb-2 px-4 py-2 w-full text-left border rounded hover:bg-gray-200"
              >
                {keyword.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleResetFilters}
          className="w-full mb-16 py-2 bg-black text-white rounded mt-5"
        >
          Reset Filters
        </button>
      </section>
    </div>
  );
};

export default Sidebar;
