
import { useState } from "react";
import { supabase } from "../services/supabase";
import { useNavigate } from "react-router-dom";

function Login() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e) => {

    e.preventDefault();

    setError("");
    setLoading(true);

    try {

      const { data, error } =
        await supabase.auth.signInWithPassword({
          email: email,
          password: password
        });

      if (error) {
        setError(error.message);
        return;
      }

      if (data.session) {
        navigate("/dashboard");
      }

    } catch (err) {

      setError("Something went wrong. Please try again.");

    } finally {

      setLoading(false);

    }
  };

  return (

    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">

      <div className="bg-white w-full max-w-md p-8 rounded-2xl shadow-xl">

        {/* Project Title */}

        <div className="text-center mb-8">

          <h1 className="text-4xl font-bold text-blue-700">
            LabCare
          </h1>

          <p className="text-gray-500 mt-2">
            Laboratory Equipment Management System
          </p>

        </div>

        {/* Login Form */}

        <h2 className="text-2xl font-semibold mb-2">
          Welcome Back!
        </h2>

        <p className="text-gray-500 mb-6">
          Sign in to access your LabCare dashboard.
        </p>

        <form onSubmit={handleLogin}>

          {/* Email */}

          <label className="block text-sm font-medium mb-2">
            Email Address
          </label>

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
            className="w-full border border-gray-300 rounded-lg p-3 mb-5 outline-none focus:ring-2 focus:ring-blue-500"
          />

          {/* Password */}

          <label className="block text-sm font-medium mb-2">
            Password
          </label>

          <div className="relative mb-5">

            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              className="w-full border border-gray-300 rounded-lg p-3 pr-20 outline-none focus:ring-2 focus:ring-blue-500"
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-3 text-sm text-blue-600"
            >
              {showPassword ? "Hide" : "Show"}
            </button>

          </div>

          {/* Error Message */}

          {error && (

            <p className="text-red-600 text-sm mb-4">
              {error}
            </p>

          )}

          {/* Login Button */}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white font-semibold p-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        <p className="text-center text-gray-400 text-sm mt-8">
          © 2026 LabCare. All Rights Reserved.
        </p>

      </div>

    </div>

  );
}

export default Login;
