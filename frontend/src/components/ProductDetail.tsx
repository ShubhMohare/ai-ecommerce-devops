import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import AddToCartButton from "./AddToCartButton";

interface Product {
  id: string;
  // thumbnail?: string;
  title: string;
  // description: string;
  category: string;
  price: number;
  rating: number;
  image_url: string;
}

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  const BASE_URL = import.meta.env.VITE_BACKEND_URL;

  useEffect(() => {
    if (!id || id === "undefined") return;
    axios
      .get(BASE_URL + `/products/${id}`)
      .then((response) => {
        setProduct(response.data.product as Product);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching product", error);
        setLoading(false);
      });
  }, [BASE_URL, id]);

  if (!id || id === "undefined")
    return <div className="p-5">Invalid product ID.</div>;
  if (loading) return <div className="p-5">Loading...</div>;
  if (!product) return <div className="p-5">Product not found.</div>;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800 mb-6 transition-colors"
      >
        ← Back to products
      </Link>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="md:flex">
          <div className="md:w-2/5 bg-gray-50">
            <img
              src={product.image_url}
              alt={product.title}
              className="w-full h-72 md:h-full object-cover"
            />
          </div>
          <div className="md:w-3/5 p-6 flex flex-col justify-between">
            <div>
              <span className="inline-block text-xs font-medium text-cyan-600 bg-cyan-50 px-2 py-0.5 rounded mb-3 capitalize">
                {product.category}
              </span>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                {product.title}
              </h1>
              <div className="flex items-center gap-4 mb-4">
                <span className="text-2xl font-bold text-gray-900">
                  ${Number(product.price).toFixed(2)}
                </span>
                <span className="text-sm text-amber-500 font-medium">
                  ★ {product.rating}
                </span>
              </div>
            </div>
            <div className="mt-6">
              <AddToCartButton
                id={product.id}
                title={product.title}
                price={product.price}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
