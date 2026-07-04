import { useEffect, useState } from "react";
import { useFilter } from "./useFilter";
import { Link, useLocation } from "react-router-dom";
import useAuth from "../contexts/useAuth";
import axios from "axios";
import { useCart } from "../contexts/useCart";

interface Product {
  category: string;
}

interface FetchResponse {
  products: Product[];
}

interface SidebarProps {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

const Sidebar = ({ mobileOpen = false, onMobileClose }: SidebarProps) => {
  const location = useLocation();
  const {
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    minPrice,
    setMinPrice,
    maxPrice,
    setMaxPrice,
  } = useFilter();

  const { user, logout } = useAuth();
  const { toggleOpen, items } = useCart();

  const { role, username } = (() => {
    if (!user) return { username: null, role: null };
    return {
      username: (user as Record<string, unknown>).username as string | null,
      role: (user as Record<string, unknown>).role as string | null,
    };
  })();

  const handleLogout = async () => {
    try {
      const BASE_URL = import.meta.env.VITE_BACKEND_URL;
      await axios.post(BASE_URL + "/auth/logout", null, {
        withCredentials: true,
      });
    } finally {
      logout();
    }
  };

  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const BASE_URL = import.meta.env.VITE_BACKEND_URL;
        const response = await axios.get<FetchResponse>(
          `${BASE_URL}/products?limit=999`
        );
        const listProducts = response.data.products;

        const uniqueCategories = Array.from(
          new Set(listProducts.map((product) => product.category))
        );

        setCategories(uniqueCategories);
      } catch (error) {
        console.error("Error fetching product", error);
      }
    };

    fetchCategories();

    window.addEventListener("categories-updated", fetchCategories);
    return () =>
      window.removeEventListener("categories-updated", fetchCategories);
  }, [location.pathname]);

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

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("");
    setMinPrice(undefined);
    setMaxPrice(undefined);
  };

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
          onClick={onMobileClose}
        />
      )}

      <div
        className={`
          fixed md:static inset-y-0 left-0 z-50 flex flex-col w-72 bg-white border-r border-gray-100 shadow-sm shrink-0
          transform transition-transform duration-300 md:transform-none
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0
        `}
      >
        {/* Mobile close row */}
        <div className="md:hidden flex items-center justify-between px-5 py-3 border-b border-gray-100">
          <Link
            to="/"
            onClick={onMobileClose}
            className="flex items-center gap-2"
          >
            <img src="/logo-full.svg" alt="E-Commerce" className="h-8" />
          </Link>
          <button
            onClick={onMobileClose}
            className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 text-xl leading-none"
            aria-label="Close menu"
          >
            ×
          </button>
        </div>

        {/* Logo — desktop only (mobile shows the close row above) */}
        <div className="hidden md:block px-5 pt-5 pb-4 border-b border-gray-100">
          <Link to="/" className="flex items-center gap-2">
            <img src="/logo-full.svg" alt="E-Commerce" className="h-9" />
          </Link>
        </div>

        {/* User nav */}
        <div className="px-5 py-4 border-b border-gray-100">
          {username ? (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-7 h-7 rounded-full bg-cyan-100 flex items-center justify-center text-cyan-700 text-xs font-bold uppercase">
                  {username.charAt(0)}
                </div>
                <span className="text-sm font-medium text-gray-700 truncate">
                  {username}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={toggleOpen}
                  className="flex-1 px-3 py-1.5 text-sm font-medium bg-gray-50 border border-gray-200 text-gray-700 rounded-md hover:bg-gray-100 transition-colors"
                >
                  Cart{" "}
                  {items.length > 0 && (
                    <span className="ml-1 bg-cyan-600 text-white text-xs px-1.5 py-0.5 rounded-full">
                      {items.length}
                    </span>
                  )}
                </button>
                {role === "admin" && (
                  <Link
                    to="/admin"
                    className="flex-1 px-3 py-1.5 text-sm font-medium text-center bg-gray-50 border border-gray-200 text-gray-700 rounded-md hover:bg-gray-100 transition-colors"
                  >
                    Admin
                  </Link>
                )}
              </div>
              <button
                onClick={handleLogout}
                className="w-full px-3 py-1.5 text-sm font-medium bg-red-50 border border-red-200 text-red-600 rounded-md hover:bg-red-100 transition-colors"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Link
                to="/login"
                className="block w-full text-center px-4 py-2 bg-cyan-600 text-white rounded-md text-sm font-medium hover:bg-cyan-700 transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="block w-full text-center px-4 py-2 bg-white text-gray-700 border border-gray-200 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
              >
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Filters */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">
            Filters
          </p>

          {/* Search */}
          <div className="mb-4">
            <label className="block text-xs font-medium text-gray-500 mb-1">
              Search
            </label>
            <input
              type="text"
              className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition"
              placeholder="Search products…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Price range */}
          <div className="mb-4">
            <label className="block text-xs font-medium text-gray-500 mb-2">
              Price range
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1 min-w-0">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
                  $
                </span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="w-full border border-gray-200 rounded-md pl-6 pr-2 py-2 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition"
                  placeholder="Min"
                  value={minPrice ?? ""}
                  onChange={handleMinPriceChange}
                />
              </div>
              <span className="text-gray-300 text-xs shrink-0">—</span>
              <div className="relative flex-1 min-w-0">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
                  $
                </span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="w-full border border-gray-200 rounded-md pl-6 pr-2 py-2 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition"
                  placeholder="Max"
                  value={maxPrice ?? ""}
                  onChange={handleMaxPriceChange}
                />
              </div>
            </div>
          </div>

          {/* Categories */}
          <div className="mb-4">
            <p className="text-xs font-medium text-gray-500 mb-2">Category</p>
            <div className="space-y-1">
              {categories.map((category, index) => (
                <label
                  key={index}
                  className={`flex items-center gap-2 px-3 py-2 rounded-md cursor-pointer text-sm transition-colors ${
                    selectedCategory === category
                      ? "bg-cyan-50 text-cyan-700 font-medium"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="category"
                    value={category}
                    onChange={() => handleRadioChangeCategories(category)}
                    className="accent-cyan-600"
                    checked={selectedCategory === category}
                  />
                  {category.charAt(0).toUpperCase() +
                    category.slice(1).toLowerCase()}
                </label>
              ))}
            </div>
          </div>

          <button
            onClick={handleResetFilters}
            className="w-full py-2 text-sm font-medium border border-gray-200 text-gray-600 rounded-md hover:bg-gray-50 transition-colors"
          >
            Reset Filters
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
