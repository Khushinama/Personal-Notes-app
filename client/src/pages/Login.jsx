// src/pages/Login.jsx
import React, { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import axios from "axios"; // ⬅ YOU FORGOT THIS IMPORT
import toast from "react-hot-toast";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Forgot password state
  const [cooldown, setCooldown] = useState(0);

  // Validation states
  const [emailTouched, setEmailTouched] = useState(false);
  const [passwordTouched, setPasswordTouched] = useState(false);

  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const { login, user } = useContext(AuthContext);
  const navigate = useNavigate();

  // ================= VALIDATION =====================
  const validateEmail = (v) => {
    if (!v) return "Email is required";
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(v) ? "" : "Please enter a valid email";
  };

  const validatePassword = (v) => {
    if (!v) return "Password is required";
    if (v.length < 8) return "Minimum 8 characters";
    if (!/[A-Z]/.test(v)) return "Must contain uppercase letter";
    if (!/[a-z]/.test(v)) return "Must contain lowercase letter";
    if (!/[0-9]/.test(v)) return "Must contain a number";
    if (!/[^A-Za-z0-9]/.test(v)) return "Must contain a special character";
    return "";
  };

  const updateEmailError = () => {
    if (emailTouched) setEmailError(validateEmail(email));
  };

  const updatePasswordError = () => {
    if (passwordTouched) setPasswordError(validatePassword(password));
  };

  // Redirect if logged in
  useEffect(() => {
    if (user) navigate("/", { replace: true });
  }, [user, navigate]);

  // ================= LOGIN SUBMIT =====================
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Mark fields as touched
    setEmailTouched(true);
    setPasswordTouched(true);

    // Validate
    const eErr = validateEmail(email);
    const pErr = validatePassword(password);

    setEmailError(eErr);
    setPasswordError(pErr);

    if (eErr || pErr) {
      setLoading(false);
      return;
    }

    try {
      const load = toast.loading("Logging in...");

      // 🔹 REAL API CALL (DO NOT REMOVE)
      await login(email.trim().toLowerCase(), password);

      toast.dismiss(load);
      toast.success("Login Successful 🎉");


    } catch (err) {
      toast.error(err.response?.data?.msg || "Login Failed ❌");
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // ================= SEND RESET OTP =====================
  const handleForgotPassword = async () => {
    if (!email.trim()) {
      toast.error("Enter email first");
      return;
    }

    const emailErr = validateEmail(email);
    if (emailErr) {
      toast.error(emailErr);
      return;
    }

    // cooldown protection
    if (cooldown > 0) return;

    try {
      toast.loading("Sending OTP...");

      const { data } = await axios.post("/api/auth/send-reset-otp", {
        email,
      });

      toast.dismiss();

      if (!data.success) return toast.error(data.message);

      toast.success("OTP sent to email 📩");
      localStorage.setItem("resetEmail", email); // store for next page
      startCooldown();
      navigate("/reset-password");
    } catch (err) {
      toast.dismiss();
      toast.error("Failed to send OTP");
      console.log(err);
    }
  };

  // 30 sec timer
  const startCooldown = () => {
    setCooldown(30);
    const timer = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // ================= UI =====================
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white p-10 rounded-2xl shadow-xl border">
        {/* HEADER */}
        <h2 className="text-3xl font-bold text-center mb-6 text-gray-900">
          Welcome Back
        </h2>

        {/* SERVER ERROR */}
        {error && (
          <p className="bg-red-100 text-red-700 p-2 rounded-md mb-3 text-sm">
            {error}
          </p>
        )}

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* EMAIL FIELD */}
          <div>
            <label className="text-sm font-medium">Email</label>
            <input
              type="email"
              value={email}
              disabled={loading}
              onChange={(e) => {
                setEmail(e.target.value);
                updateEmailError();
              }}
              onFocus={() => {
                setEmailTouched(true);
                updateEmailError();
              }}
              className={`w-full mt-2 p-3 rounded-lg border ${
                emailTouched && emailError
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
              placeholder="you@example.com"
            />
            {emailTouched && emailError && (
              <p className="text-xs text-red-600">{emailError}</p>
            )}
          </div>

          {/* PASSWORD FIELD */}
          <div>
            <label className="text-sm font-medium">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                disabled={loading}
                onChange={(e) => {
                  setPassword(e.target.value);
                  updatePasswordError();
                }}
                onFocus={() => {
                  setPasswordTouched(true);
                  updatePasswordError();
                }}
                className={`w-full mt-2 p-3 rounded-lg border ${
                  passwordTouched && passwordError
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-4 text-gray-500"
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>

            {passwordTouched && passwordError && (
              <p className="text-xs text-red-600">{passwordError}</p>
            )}
          </div>

          {/* FORGOT PASSWORD BUTTON */}
          <div className="flex justify-end -mt-2">
            <button
              type="button"
              onClick={handleForgotPassword}
              disabled={cooldown > 0}
              className="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
            >
              {cooldown > 0 ? `Wait ${cooldown}s` : "Forgot Password?"}
            </button>
          </div>

          {/* LOGIN BUTTON */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gray-900 hover:bg-gray-800 text-white font-semibold py-3 rounded-lg"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {/* FOOTER */}
        <p className="text-center mt-5 text-gray-600 text-sm">
          Don't have an account?{" "}
          <a href="/register" className="font-semibold text-gray-900">
            Create account
          </a>
        </p>
      </div>
    </div>
  );
};

export default Login;
