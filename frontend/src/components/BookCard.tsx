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
    <div className="bg-white border border-gray-100 rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col overflow-hidden group">
      <Link to={`/product/${id}`} className="block overflow-hidden">
        <img
          src={image}
          alt={title}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </Link>
      <div className="p-4 flex flex-col flex-1">
        <Link
          to={`/product/${id}`}
          className="hover:text-cyan-700 transition-colors"
        >
          <h2 className="font-semibold text-gray-900 text-sm leading-snug line-clamp-2">
            {title}
          </h2>
        </Link>
        {description ? (
          <p className="text-xs text-gray-500 mt-1 line-clamp-2 flex-1">
            {description}
          </p>
        ) : (
          <div className="flex-1" />
        )}
        <div className="mt-3 flex items-center justify-between">
          <span className="text-base font-bold text-gray-900">
            ${Number(price).toFixed(2)}
          </span>
          <span className="text-xs text-amber-500 font-medium">★ {rating}</span>
        </div>
        <div className="mt-3">
          <AddToCartButton id={id} title={title} price={price} />
        </div>
      </div>
    </div>
  );
};

export default BookCard;
