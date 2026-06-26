import { useCart } from "../contexts/useCart";
import useAuth from "../contexts/useAuth";
import axios from "axios";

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
  const { api } = useAuth();

  return (
    <button
      onClick={async () => {
        try {
          const res = await api.post(`/carts/products/${id}`);

          addItem({
            id: res.data.id,
            title: title,
            price: price,
            qty: 1,
          });
        } catch (error) {
          if (axios.isAxiosError(error)) {
            console.log(error.response?.status);
            console.log(error.response?.data);
            console.log(error.response?.headers);
          } else {
            console.error(error);
          }
        }
      }}
      className="mt-2 px-4 py-2 bg-blue-500 text-white rounded"
    >
      Add to cart
    </button>
  );
};

export default AddToCartButton;
