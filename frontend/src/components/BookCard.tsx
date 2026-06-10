import React from "react";
import { Link } from "react-router-dom";

interface BookCardProps {
  id: string;
  title: string;
  image: string;
  price: number;
  description?: string;
}

const BookCard: React.FC<BookCardProps> = ({
  id,
  title,
  image,
  price,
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
        <h2 className="font-bold">{title}</h2>
        {description ? (
          <p className="text-sm text-gray-600 mt-1 line-clamp-3">
            {description}
          </p>
        ) : null}
        <p>${price}</p>
      </Link>
    </div>
  );
};

export default BookCard;
