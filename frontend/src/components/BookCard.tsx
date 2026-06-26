import React from "react";
import { Link } from "react-router-dom";
import AddToCartButton from "./AddToCartButton";

interface BookCardProps {
  id: string;
  title: string;
  image: string;
  price: number;
  rating: number;
  description?: string;
}

const BookCard: React.FC<BookCardProps> = ({
  id,
  title,
  image,
  price,
  rating,
  description,
}) => {
  if (!id) return null;

  return (
    <div className="border p-4 rounded">
      <Link to={`/product/${id}`}>
        <img
          src={image}
          alt={title}
          className="w-full h-32 object-cover mb-2"
        />
      </Link>
      <h2 className="font-bold">{title}</h2>
      {description ? (
        <p className="text-sm text-gray-600 mt-1 line-clamp-3">{description}</p>
      ) : null}
      <div>
        ${price} · ★ {rating}
      </div>
      <AddToCartButton id={id} title={title} price={price} />
    </div>
  );
};

// const AddToCart: React.FC<{ id: string; title: string; price: number }> = ({
//   id,
//   title,
//   price,
// }) => {
//   const { addItem } = useCart();
//   return (
//     <div className="mt-2">
//       <button
//         onClick={() => addItem({ id, title, price, qty: 1 })}
//         className="px-3 py-1 bg-blue-500 text-white rounded"
//       >
//         Add to cart
//       </button>
//     </div>
//   );
// };

export default BookCard;
