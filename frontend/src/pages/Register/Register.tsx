import axios from "axios";
import { useState } from "react";
import { IoIosEyeOff, IoIosEye } from "react-icons/io";

function Register() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleToggle = () => setShowPassword((s) => !s);
  const handleToggleConfirm = () => setShowConfirmPassword((s) => !s);

  const inputType = showPassword ? "text" : "password";
  const inputTypeConfirm = showConfirmPassword ? "text" : "password";

  const handleForm = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      const resp = await axios.post("/users", {
        username: username,
        password: password,
        confirm_password: confirmPassword,
      });

      if (resp.status < 200 || resp.status >= 300) {
        throw new Error(`HTTP ${resp.status}`);
      }

      console.log("user registered");
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <form
      onSubmit={handleForm}
      className="mt-20 ml-10 xl:w-250 lg:w-220 sm:w-160 xs:w-[20rem] p-5 "
    >
      <div className="flex flex-col  items-center justify-center m-5 gap-4 ">
        <h1 className="text-center">Create an Account</h1>

        <div>
          <input
            type="text"
            name="username"
            className="w-full bg-transparent placeholder:text-slate-400 text-slate-700 text-sm border border-slate-200 rounded-md px-3 py-2 transition duration-300 ease focus:outline-none focus:border-blue-500 hover:border-blue-300 shadow-sm focus:shadow"
            placeholder="Username"
            onChange={(e) => setUsername(e.target.value)}
            value={username}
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

        <div className="flex ">
          <input
            type={inputTypeConfirm}
            name="confirm_password"
            className="w-full bg-transparent placeholder:text-slate-400 text-slate-700 text-sm border border-slate-200 rounded-md px-3 py-2 transition duration-300 ease focus:outline-none focus:border-blue-500 hover:border-blue-300 shadow-sm focus:shadow"
            placeholder="Confirm Password"
            maxLength={15}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          <span
            className="flex justify-around items-center"
            onClick={handleToggleConfirm}
          >
            <div className="absolute mr-10">
              {showConfirmPassword ? <IoIosEye /> : <IoIosEyeOff />}
            </div>
          </span>
        </div>

        <button
          type="submit"
          className="w-80 mb-16 py-2 bg-blue-400 text-white rounded mt-5"
        >
          Submit
        </button>
      </div>
    </form>
  );
}

export default Register;
