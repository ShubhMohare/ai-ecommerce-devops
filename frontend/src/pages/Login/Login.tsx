import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { IoIosEyeOff, IoIosEye } from "react-icons/io";
import AuthForm from "../../components/AuthForm";
import axios from "axios";
import useAuth from "../../contexts/useAuth";
import { useCart } from "../../contexts/useCart";

type FormValues = {
  username: string;
  password: string;
};

interface CartProduct {
  id: string;
  cart_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  image_url: string;
  updated_at: string;
  created_at: string;
  title?: string;
}

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const from = location.state?.from?.pathname || "/";
  const registered = Boolean(location.state && location.state.registered);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [values, setValues] = useState<FormValues>({
    username: "",
    password: "",
  });
  const { addItem, clear } = useCart();

  const handleToggle = () => setShowPassword((s) => !s);
  const inputType = showPassword ? "text" : "password";

  const { restoreFromToken, api } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const handleForm = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const resp = await api.post(
        "/auth/token",
        new URLSearchParams({
          username: values.username,
          password: values.password,
        }),
        {
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
        }
      );

      const token = resp.data?.access_token;
      if (token) {
        try {
          await restoreFromToken(token);
        } catch (e) {
          console.log(e);
        }

        const resp = await api.get<CartProduct[]>("/carts");

        const cartProducts = resp.data;

        // clear local cart to ensure fresh state
        clear();

        console.log(cartProducts);
        cartProducts.forEach((product) => {
          addItem({
            id: product.product_id,
            title: product.title ?? "",
            price: Number(product.unit_price),
            qty: product.quantity,
          });
        });

        navigate(from, { replace: true });
        return;
      }
      setServerError("Login failed: unexpected response");
    } catch (err) {
      console.error(err);
      if (axios.isAxiosError(err)) {
        const message =
          err.response?.data?.detail ||
          err.response?.data?.message ||
          err.message;
        setServerError(String(message));
      } else {
        setServerError("An unexpected error occurred. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
      console.log("Login: setIsSubmitting(false) in finally");
    }
  };

  return (
    <AuthForm
      title="Login"
      onSubmit={handleForm}
      isSubmitting={isSubmitting}
      submitLabel="Login"
    >
      {serverError && (
        <div className="w-full max-w-sm text-red-600 mb-2">{serverError}</div>
      )}
      {registered && (
        <div className="w-full max-w-sm text-green-600 mb-2">
          Your account was created successfully. Please log in.
        </div>
      )}

      <div className="w-full mb-4">
        <label
          htmlFor="username"
          className="block text-sm font-medium text-slate-700 mb-1"
        >
          Username
        </label>
        <input
          id="username"
          type="text"
          value={values.username}
          onChange={(e) =>
            setValues((v) => ({ ...v, username: e.target.value }))
          }
          className="w-full bg-transparent placeholder:text-slate-400 text-slate-700 text-sm border border-slate-200 rounded-md px-3 py-2 transition duration-300 ease focus:outline-none focus:border-blue-500 hover:border-blue-300 shadow-sm focus:shadow"
          placeholder="Username"
        />
      </div>

      <div className="w-full mb-4">
        <label
          htmlFor="password"
          className="block text-sm font-medium text-slate-700 mb-1"
        >
          Password
        </label>
        <div className="relative">
          <input
            type={inputType}
            name="password"
            className="w-full pr-10 bg-transparent placeholder:text-slate-400 text-slate-700 text-sm border border-slate-200 rounded-md px-3 py-2 transition duration-300 ease focus:outline-none focus:border-blue-500 hover:border-blue-300 shadow-sm focus:shadow"
            placeholder="Password"
            maxLength={15}
            value={values.password}
            onChange={(e) =>
              setValues((v) => ({ ...v, password: e.target.value }))
            }
          />
          <button
            type="button"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-600"
            onClick={handleToggle}
            aria-hidden
          >
            {showPassword ? <IoIosEye /> : <IoIosEyeOff />}
          </button>
        </div>
      </div>
    </AuthForm>
  );
}

export default Login;
