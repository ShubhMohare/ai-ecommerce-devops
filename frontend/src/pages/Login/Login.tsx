import { useState } from "react";
import { useLocation } from "react-router-dom";
import { IoIosEyeOff, IoIosEye } from "react-icons/io";

function Login() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const location = useLocation();
  const registered = Boolean(location.state && location.state.registered);

  const handleToggle = () => setShowPassword((s) => !s);
  const inputType = showPassword ? "text" : "password";

  const handleForm = () => {};

  return (
    <form className="mt-20 ml-10 xl:w-250 lg:w-220 sm:w-160 xs:w-[20rem] p-5 ">
      <div className="flex flex-col  items-center justify-center m-5 gap-4 ">
        <h1 className="text-center">Login</h1>
        {registered && (
          <div className="w-full max-w-sm text-green-600 mb-2">
            Your account was created successfully. Please log in.
          </div>
        )}

        <div>
          <input
            type="text"
            className="w-full bg-transparent placeholder:text-slate-400 text-slate-700 text-sm border border-slate-200 rounded-md px-3 py-2 transition duration-300 ease focus:outline-none focus:border-blue-500 hover:border-blue-300 shadow-sm focus:shadow"
            placeholder="Username"
          />
        </div>

        <div className="flex ">
          <input
            type={inputType}
            name="password"
            className="w-full bg-transparent placeholder:text-slate-400 text-slate-700 text-sm border border-slate-200 rounded-md px-3 py-2 transition duration-300 ease focus:outline-none focus:border-blue-500 hover:border-blue-300 shadow-sm focus:shadow"
            placeholder="Password"
            maxLength={15}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <span
            className="flex justify-around items-center"
            onClick={handleToggle}
          >
            <div className="absolute mr-10">
              {showPassword ? <IoIosEye /> : <IoIosEyeOff />}
            </div>
          </span>
        </div>

        <button
          type="submit"
          onClick={handleForm}
          className="w-80 mb-16 py-2 bg-blue-400 text-white rounded mt-5"
        >
          Submit
        </button>
      </div>
    </form>
  );
}

export default Login;
