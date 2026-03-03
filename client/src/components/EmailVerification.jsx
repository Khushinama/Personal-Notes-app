// src/components/EmailVerification.jsx
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";

const EmailVerification = () => {
  const navigate = useNavigate();

  // email stored after registration
  const [email] = useState(localStorage.getItem("verifyEmail"));
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [message, setMessage] = useState("");

  const inputRefs = useRef([]);
  const hasInitialized = useRef(false);

  // Redirect if no email stored
  useEffect(() => {
    if (!email) {
      navigate("/register", { replace: true });
      return;
    }

    if (!hasInitialized.current) {
      hasInitialized.current = true;
      sendOtp(); // send OTP on mount
    }
  }, [email, navigate]);

  // SEND OTP
  const sendOtp = async () => {
    if (loading || resendCooldown > 0) return;

    try {
      setLoading(true);
      await axios.post("/api/auth/send-verify-otp", { email });

      toast.success("OTP sent to your email!");
      startCooldown();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  // RESEND COOLDOWN
  const startCooldown = () => {
    setResendCooldown(30);
    const timer = setInterval(() => {
      setResendCooldown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // VERIFY OTP
  const verifyOtp = async () => {
    const code = otp.join("");

    if (code.length !== 6) {
      toast.error("Please enter all 6 digits");
      return;
    }

    setVerifying(true);

    try {
      const loadingToast = toast.loading("Verifying OTP...");

      const { data } = await axios.post("/api/auth/verify-account", {
        email,
        otp: code
      });

      toast.dismiss(loadingToast);

      if (data.success) {
        toast.success("Email Verified Successfully!");
        
        // Remove email from localStorage
        localStorage.removeItem("verifyEmail");

        // Now the user can login
        navigate("/login", { replace: true });
      } else {
        toast.error(data.message || "Invalid OTP");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Verification failed");
    } finally {
      setVerifying(false);
    }
  };

  // OTP input handling
  const handleChange = (index, value) => {
    if (!/^\d?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "Enter" && otp.join("").length === 6) {
      verifyOtp();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const paste = e.clipboardData.getData("text").trim();
    if (/^\d{6}$/.test(paste)) {
      setOtp(paste.split(""));
      inputRefs.current[5]?.focus();
    }
  };

  if (!email) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-2xl font-bold text-center mb-4">Verify Your Email</h2>
          <p className="text-center text-gray-600 mb-6">
            A 6-digit code has been sent to: <br />
            <span className="font-medium">{email}</span>
          </p>

          {/* OTP INPUT */}
          <div className="flex justify-center gap-2 mb-6">
            {otp.map((item, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="text"
                value={item}
                maxLength={1}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={index === 0 ? handlePaste : undefined}
                className="w-12 h-12 text-center text-xl font-bold border-2 border-gray-300 rounded-lg focus:border-indigo-600 outline-none"
              />
            ))}
          </div>

          <button
            onClick={verifyOtp}
            disabled={otp.join("").length !== 6 || verifying}
            className="w-full bg-indigo-600 text-white font-semibold py-3 rounded-lg"
          >
            {verifying ? "Verifying..." : "Verify Email"}
          </button>

          <p className="text-center mt-5 text-sm">
            Didn’t get the code?{" "}
            <button
              onClick={sendOtp}
              disabled={resendCooldown > 0}
              className="text-indigo-600 font-medium disabled:text-gray-500"
            >
              {resendCooldown > 0
                ? `Resend in ${resendCooldown}s`
                : "Resend OTP"}
            </button>
          </p>

        </div>

      </div>
    </div>
  );
};

export default EmailVerification;
