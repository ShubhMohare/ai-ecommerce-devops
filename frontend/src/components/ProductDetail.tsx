import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id || id === "undefined") return;
    axios
      .get(`http://localhost:8000/products/${id}`)
      .then((response) => {
        setProduct(response.data.product);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching product", error);
        setLoading(false);
      });
  }, [id]);

  if (!id || id === "undefined")
    return <div className="p-5">Invalid product ID.</div>;
  if (loading) return <div className="p-5">Loading...</div>;
  if (!product) return <div className="p-5">Product not found.</div>;

  return (
    <div className="p-8 max-w-xl">
      <Link to="/" className="text-blue-500 underline mb-4 block">
        ← Back
      </Link>
      <img
        src={product.thumbnail}
        alt={product.title}
        className="w-full h-64 object-cover rounded mb-4"
      />
      <h1 className="text-2xl font-bold mb-2">{product.title}</h1>
      <p className="text-gray-500 mb-1 capitalize">{product.category}</p>
      <p className="text-lg font-semibold mb-1">${product.price}</p>
      <p className="text-yellow-500">Rating: {product.rating} / 5</p>
    </div>
  );
};

export default ProductDetail;
