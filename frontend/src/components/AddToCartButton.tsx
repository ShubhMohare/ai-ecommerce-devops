import { useCart } from "../contexts/useCart";
import useAuth from "../contexts/useAuth";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";

const AddToCartButton = ({
  id,
  title,
  price,
}: {
  id: string;
  title: string;
  price: number;
}) => {
  const { addItem } = useCart();
  const { api, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <button
      onClick={async () => {
        if (!isAuthenticated) {
          navigate("/login", { state: { from: location } });
          return;
        }

        try {
          await api.post(`/carts/products/${id}`);
          addItem({ id, title, price, qty: 1 });
        } catch (error) {
          if (axios.isAxiosError(error)) {
            console.log(error.response?.status);
          } else {
            console.error(error);
          }
        }
      }}
      className="w-full py-2 bg-cyan-600 text-white rounded-md text-sm font-medium hover:bg-cyan-700 active:bg-cyan-800 transition-colors"
    >
      Add to cart
    </button>
  );
};

export default AddToCartButton;
