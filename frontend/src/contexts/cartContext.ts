import { createContext } from "react";

export type CartItem = {
  id: string;
  title: string;
  price: number;
  qty: number;
};

export type CartContextType = {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  clear: () => void;
  total: number;
  toggleOpen: () => void;
  open: boolean;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export default CartContext;
