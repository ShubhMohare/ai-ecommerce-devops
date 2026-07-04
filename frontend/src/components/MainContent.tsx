import { useEffect, useState } from "react";
import { useFilter } from "./useFilter";
// import { Tally3 } from "lucide-react";
import axios from "axios";
import BookCard from "./BookCard";

interface Product {
  id: string;
  title: string;
  category: string;
  price: number;
  rating: number;
  image_url: string;
  description?: string;
}

const MainContent = () => {
  const { searchQuery, selectedCategory, minPrice, maxPrice } = useFilter();

  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  // const [filter, setFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  // const [dropdownOpen, setDropdownOpen] = useState(false);
  const itemsPerPage = 12;

  useEffect(() => {
    const BASE_URL = import.meta.env.VITE_BACKEND_URL;

    const url =
      BASE_URL +
      `/products?limit=${itemsPerPage}&skip=${(currentPage - 1) * itemsPerPage}`;

    axios
      .get(url)
      .then((response) => {
        console.log(url);
        setProducts(response.data.products);
        if (response.data.total !== undefined) setTotal(response.data.total);
      })
      .catch((error) => {
        console.error("Error fetching data", error);
      });
  }, [currentPage]);

  const getFilteredProducts = () => {
    let filteredProducts = products;

    if (selectedCategory) {
      filteredProducts = filteredProducts.filter(
        (product) => product.category === selectedCategory
      );
    }

    if (minPrice !== undefined) {
      filteredProducts = filteredProducts.filter(
        (product) => product.price >= minPrice
      );
    }

    if (maxPrice !== undefined) {
      filteredProducts = filteredProducts.filter(
        (product) => product.price <= maxPrice
      );
    }

    if (searchQuery) {
      filteredProducts = filteredProducts.filter((product) =>
        product.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return filteredProducts;
  };

  const filteredProducts = getFilteredProducts();

  const totalPages = Math.ceil((total || products.length) / itemsPerPage);

  const handlePageChange = (page: number) => {
    if (page > 0 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const getPaginationButtons = () => {
    const buttons: number[] = [];
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, currentPage + 2);

    if (currentPage - 2 < 1) {
      endPage = Math.min(totalPages, endPage + (2 - currentPage - 1));
    }

    if (currentPage + 2 > totalPages) {
      startPage = Math.min(
        totalPages,
        startPage - (2 - totalPages - currentPage)
      );
    }

    for (let page = startPage; page <= endPage; page++) {
      buttons.push(page);
    }

    return buttons;
  };

  return (
    <section className="p-4 md:p-6">
      <div className="mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredProducts.map((product, index) => (
            <BookCard
              key={product.id ?? index}
              id={product.id}
              title={product.title}
              image={product.image_url}
              price={product.price}
              rating={product.rating}
              description={product.description}
            />
          ))}
        </div>

        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-1 mt-8">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-2 text-sm font-medium text-gray-600 border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              ← Prev
            </button>

            <div className="flex gap-1">
              {getPaginationButtons().map((page) => (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`w-9 h-9 text-sm font-medium rounded-md transition-colors ${
                    page === currentPage
                      ? "bg-cyan-600 text-white"
                      : "border border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>

            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-3 py-2 text-sm font-medium text-gray-600 border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default MainContent;
