import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { IoIosEyeOff, IoIosEye } from "react-icons/io";

type FormValues = {
  username: string;
  password: string;
  confirm_password: string;
};
type FormErrors = Partial<Record<keyof FormValues, string>>;

const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/; // example: 3-20 chars, letters/numbers/underscore
const minPasswordLength = 8;

function Register() {
  const [values, setValues] = useState<FormValues>({
    username: "",
    password: "",
    confirm_password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleToggle = () => setShowPassword((s) => !s);
  const handleToggleConfirm = () => setShowConfirmPassword((s) => !s);

  const inputType = showPassword ? "text" : "password";
  const inputTypeConfirm = showConfirmPassword ? "text" : "password";

  const validateField = (
    name: keyof FormValues,
    val: string,
    all: FormValues
  ): string | undefined => {
    if (!val.trim()) return "This field is required.";
    if (name === "username") {
      if (!usernameRegex.test(val))
        return "Username must be 3–20 chars: letters, numbers, or _.";
    }
    if (name === "password") {
      if (val.length < minPasswordLength)
        return `Password must be ≥ ${minPasswordLength} characters.`;
    }
    if (name === "confirm_password") {
      if (val !== all.password) return "Passwords do not match.";
    }
    return undefined;
  };

  const validateAll = (vals: FormValues): FormErrors => {
    const next: FormErrors = {};
    (Object.keys(vals) as (keyof FormValues)[]).forEach((k) => {
      const e = validateField(k, vals[k], vals);
      if (e) next[k] = e;
    });

    if (!next.confirm_password && vals.confirm_password !== vals.password)
      next.confirm_password = "Passwords do not match.";
    return next;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target as HTMLInputElement;
    const next = { ...values, [name]: value } as FormValues;
    setValues(next);

    const nextErrors: FormErrors = { ...errors };
    const fieldError = validateField(name as keyof FormValues, value, next);
    if (fieldError) nextErrors[name as keyof FormValues] = fieldError;
    else delete nextErrors[name as keyof FormValues];

    if (name === "password") {
      const confirmErr = validateField(
        "confirm_password",
        next.confirm_password,
        next
      );
      if (confirmErr) nextErrors.confirm_password = confirmErr;
      else delete nextErrors.confirm_password;
    }

    setErrors(nextErrors);
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target as HTMLInputElement;
    const err = validateField(name as keyof FormValues, value, values);
    setErrors((prev) => {
      const next = { ...prev };
      if (err) next[name as keyof FormValues] = err;
      else delete next[name as keyof FormValues];
      return next;
    });
  };

  const handleForm = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    const nextErrors = validateAll(values);
    setErrors(nextErrors);
    setSubmitted(true);

    if (Object.keys(nextErrors).length !== 0) {
      return;
    }
    // success
    console.log("submit", values);
    try {
      await axios.post("/users", {
        username: values.username,
        password: values.password,
        confirm_password: values.confirm_password,
      });

      navigate("/login", { state: { registered: true } });
    } catch (e) {
      console.error(e);

      if (axios.isAxiosError(e)) {
        const data = e.response?.data;
        if (data) {
          if (data.errors && typeof data.errors === "object") {
            setErrors((prev) => ({ ...prev, ...(data.errors as FormErrors) }));
            setServerError(null);
            return;
          }
          if (data.message) {
            setServerError(String(data.message));
            return;
          }
        }
      }
      setServerError("An unexpected error occurred. Please try again.");
    }
  };

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <form
      onSubmit={handleForm}
      className="mt-20 mx-auto p-5 w-full items-center"
    >
      <h1 className="text-center">Create an Account</h1>
      {serverError && (
        <div className="w-full max-w-sm text-red-600 mb-2">{serverError}</div>
      )}
      <div className="flex flex-col items-start justify-center m-5 gap-4 w-100 w-max-sm">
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
            name="username"
            className="w-full bg-transparent placeholder:text-slate-400 text-slate-700 text-sm border border-slate-200 rounded-md px-3 py-2 transition duration-300 ease focus:outline-none focus:border-blue-500 hover:border-blue-300 shadow-sm focus:shadow"
            placeholder="Username"
            onChange={handleChange}
            onBlur={handleBlur}
            value={values.username}
          />
          {errors.username && (
            <div style={{ color: "red" }}>{errors.username}</div>
          )}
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
              id="password"
              type={inputType}
              name="password"
              className="w-full pr-10 bg-transparent placeholder:text-slate-400 text-slate-700 text-sm border border-slate-200 rounded-md px-3 py-2 transition duration-300 ease focus:outline-none focus:border-blue-500 hover:border-blue-300 shadow-sm focus:shadow"
              placeholder="Password"
              maxLength={15}
              value={values.password}
              onChange={handleChange}
              onBlur={handleBlur}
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
          {errors.password && (
            <div style={{ color: "red" }}>{errors.password}</div>
          )}
        </div>

        <div className="w-full mb-4">
          <label
            htmlFor="confirm_password"
            className="block text-sm font-medium text-slate-700 mb-1"
          >
            Confirm Password
          </label>
          <div className="relative">
            <input
              id="confirm_password"
              type={inputTypeConfirm}
              name="confirm_password"
              className="w-full pr-10 bg-transparent placeholder:text-slate-400 text-slate-700 text-sm border border-slate-200 rounded-md px-3 py-2 transition duration-300 ease focus:outline-none focus:border-blue-500 hover:border-blue-300 shadow-sm focus:shadow"
              placeholder="Confirm Password"
              maxLength={15}
              value={values.confirm_password}
              onChange={handleChange}
              onBlur={handleBlur}
            />
            <button
              type="button"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-600"
              onClick={handleToggleConfirm}
              aria-hidden
            >
              {showConfirmPassword ? <IoIosEye /> : <IoIosEyeOff />}
            </button>
          </div>
          {errors.confirm_password && (
            <div style={{ color: "red" }}>{errors.confirm_password}</div>
          )}
        </div>

        <button
          type="submit"
          disabled={hasErrors}
          className={`w-full mb-16 py-2 rounded mt-5 ${
            hasErrors
              ? "bg-gray-300 text-gray-500 cursor-not-allowed"
              : "bg-blue-400 text-white hover:bg-blue-500"
          }`}
        >
          Submit
        </button>
        {submitted && Object.keys(errors).length === 0 && (
          <div role="status">Form submitted successfully</div>
        )}
      </div>
    </form>
  );
}

export default Register;
