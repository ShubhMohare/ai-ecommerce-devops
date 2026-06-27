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

    // switch (filter) {
    //   case "expensive":
    //     return filteredProducts.sort((a, b) => b.price - a.price);
    //   case "cheap":
    //     return filteredProducts.sort((a, b) => a.price - b.price);
    //   case "popular":
    //     return filteredProducts.sort((a, b) => b.rating - a.rating);
    //   default:
    //     return filteredProducts;
    // }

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
    <section className="ml-10 xl:w-220 lg:w-220 sm:w-160 xs:w-[20rem] p-5">
      <div className="mb-5">
        {/* <div className="flex flex-col sm:flex-row justify-between items-center">
          <div className="relative mb-5 mt-5">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="border px-4 py-2 rounded-full flex items-center"
            >
              <Tally3 className="mr-2" />

              {filter === "all"
                ? "Filter"
                : filter.charAt(0).toLowerCase() + filter.slice(1)}
            </button>

            {dropdownOpen && (
              <div className="absolute bg-white border-gray-300 rounded mt-2 w-full sm:w-40">
                <button
                  onClick={() => setFilter("cheap")}
                  className="block px-4 py-2 w-full text-left hover:bg-gray-200"
                >
                  Cheap
                </button>

                <button
                  onClick={() => setFilter("expensive")}
                  className="block px-4 py-2 w-full text-left hover:bg-gray-200"
                >
                  Expensive
                </button>

                <button
                  onClick={() => setFilter("popular")}
                  className="block px-4 py-2 w-full text-left hover:bg-gray-200"
                >
                  Popular
                </button>
              </div>
            )}
          </div>
        </div> */}

        <div className="grid grid-cols-4 sm:grid-cols-3 md:grid-cols-4 gap-5">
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

        <div className="flex flex-col sm:flex-row justify-btween items-center mt-5">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="border px-4 py-2 mx-2 rounded-full"
          >
            Previous
          </button>

          <div className="flex flex-wrap justify-center">
            {getPaginationButtons().map((page) => (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className={`border px-4 py-2 mx-1 rounded-full
                ${page === currentPage ? "bg-black text-white" : ""}`}
              >
                {page}
              </button>
            ))}
          </div>

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="border px-4 py-2 mx-2 rounded-full"
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
};

export default MainContent;
