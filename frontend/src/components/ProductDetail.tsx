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
    <div className="ml-10 p-5 w-[60%]">
      <Link to="/" className="mb-5 px-4 py-2 bg-black text-white rounded">
        ← Back
      </Link>
      <img
        src={product.image_url}
        alt={product.title}
        className="mt-5 w-[50%] h-auto mb-5"
      />
      <h1 className="text-2xl font-bold mb-2">{product.title}</h1>
      <p className="text-gray-500 mb-1 capitalize">{product.category}</p>
      <div className="flex">
        <p>Price: ${product.price}</p>
        <p className="ml-10">Rating: {product.rating}</p>
      </div>
      <div className="mt-4">
        <AddToCartButton
          id={product.id}
          title={product.title}
          price={product.price}
        />
      </div>
    </div>
  );
};

export default ProductDetail;

// const AddToCartButton = ({ product }: { product: Product }) => {
//   const { addItem } = useCart();
//   return (
//     <button
//       onClick={async () => {
//         const BASE_URL = import.meta.env.VITE_BACKEND_URL;

//         await axios
//           .post(BASE_URL + "/products/" + product.id)
//           .then(() => {
//             addItem({
//               id: product.id,
//               title: product.title,
//               price: product.price,
//               qty: 1,
//             });
//           })
//           .catch((error) => {
//             console.error("Error fetching data", error);
//           });
//       }}
//       className="mt-2 px-4 py-2 bg-blue-500 text-white rounded"
//     >
//       Add to cart
//     </button>
//   );
// };
