import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";

const ResetPassword = () => {
  const navigate = useNavigate();
  const email = localStorage.getItem("resetEmail");

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [step, setStep] = useState(1);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [passwordError, setPasswordError] = useState("");
  const [confirmError, setConfirmError] = useState("");

  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  const [passwordTouched, setPasswordTouched] = useState(false);

  const inputRefs = useRef([]);

  // ---------------- PASSWORD VALIDATION ----------------
  const validatePassword = (v) => {
    if (!v) return "Password is required";
    if (v.length < 8) return "Minimum 8 characters";
    if (!/[A-Z]/.test(v)) return "Must contain uppercase letter";
    if (!/[a-z]/.test(v)) return "Must contain lowercase letter";
    if (!/[0-9]/.test(v)) return "Must contain a number";
    if (!/[^A-Za-z0-9]/.test(v)) return "Must contain a special character";
    return "";
  };

  const updatePasswordError = () => {
    if (passwordTouched) {
      const pErr = validatePassword(newPassword);
      setPasswordError(pErr);

      if (confirmPassword && newPassword !== confirmPassword) {
        setConfirmError("Passwords do not match");
      } else {
        setConfirmError("");
      }
    }
  };

  // Redirect if user directly opens page
  useEffect(() => {
    if (!email) navigate("/login");
  }, [email, navigate]);

  // ---------------- OTP LOGIC ----------------
  const handleOtpChange = (value, index) => {
    if (!/^\d?$/.test(value)) return;

    const arr = [...otp];
    arr[index] = value;
    setOtp(arr);

    if (value && index < 5) inputRefs.current[index + 1].focus();
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const verifyOtp = () => {
    if (otp.join("").length !== 6) {
      toast.error("Enter all 6 digits");
      return;
    }
    toast.success("OTP Verified!");
    setStep(2);
  };

  // ---------------- RESET PASSWORD ----------------
  const handlePasswordReset = async () => {
    const code = otp.join("");

    setPasswordTouched(true);

    const pErr = validatePassword(newPassword);
    setPasswordError(pErr);

    if (pErr) return toast.error(pErr);

    if (newPassword !== confirmPassword) {
      setConfirmError("Passwords do not match");
      return toast.error("Passwords do not match");
    }

    try {
      const { data } = await axios.post("/api/auth/reset-password", {
        email,
        otp: code,
        newPassword,
      });

      if (data.success) {
        toast.success("Password Reset Successful 🎉");
        localStorage.removeItem("resetEmail");
        navigate("/login");
      } else {
        toast.error(data.message);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white shadow-xl rounded-2xl p-8 w-full max-w-lg">
        <h1 className="text-2xl font-bold text-center">Reset Password</h1>

        <p className="text-center text-gray-600 mt-2">
          {step === 1 ? (
            <>
              Enter the OTP sent to <br />
              <span className="font-medium">{email}</span>
            </>
          ) : (
            "Enter your new password"
          )}
        </p>

        {/* STEP 1 : OTP */}
        {step === 1 && (
          <>
            <div className="flex justify-center gap-3 mt-6 mb-6">
              {otp.map((v, i) => (
                <input
                  key={i}
                  ref={(el) => (inputRefs.current[i] = el)}
                  type="text"
                  maxLength={1}
                  value={v}
                  onChange={(e) => handleOtpChange(e.target.value, i)}
                  onKeyDown={(e) => handleKeyDown(e, i)}
                  className="w-12 h-12 bg-gray-100 rounded-lg text-xl text-center border"
                />
              ))}
            </div>

            <button
              onClick={verifyOtp}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl mt-4"
            >
              Verify OTP
            </button>
          </>
        )}

        {/* STEP 2 : NEW PASSWORD */}
        {step === 2 && (
          <>
            {/* New Password */}
            <div className="mt-6">
              <label className="text-sm font-medium">New Password</label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    updatePasswordError();
                  }}
                  onFocus={() => {
                    setPasswordTouched(true);
                    updatePasswordError();
                  }}
                  className="w-full mt-2 p-3 bg-gray-100 rounded-xl"
                  placeholder="Enter new password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2"
                >
                  {showPass ? "🙈" : "👁"}
                </button>
              </div>

              {passwordError && (
                <p className="text-red-600 text-xs mt-1">{passwordError}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="mt-4">
              <label className="text-sm font-medium">Confirm Password</label>
              <div className="relative">
                <input
                  type={showConfirmPass ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    updatePasswordError();
                  }}
                  onFocus={() => {
                    setPasswordTouched(true);
                    updatePasswordError();
                  }}
                  className="w-full mt-2 p-3 bg-gray-100 rounded-xl"
                  placeholder="Confirm password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPass(!showConfirmPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2"
                >
                  {showConfirmPass ? "🙈" : "👁"}
                </button>
              </div>

              {confirmError && (
                <p className="text-red-600 text-xs mt-1">{confirmError}</p>
              )}
            </div>

            <button
              onClick={handlePasswordReset}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl mt-6"
            >
              Reset Password
            </button>
          </>
        )}

        <p className="text-center text-sm mt-4">
          Back to{" "}
          <button
            onClick={() => navigate("/login")}
            className="text-indigo-600 hover:text-indigo-800 font-medium"
          >
            Login
          </button>
        </p>
      </div>
    </div>
  );
};

export default ResetPassword;
