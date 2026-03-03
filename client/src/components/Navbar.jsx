import { useContext, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";

const Navbar = () => {
  const { user, setUser, logout,updateProfilePic } = useContext(AuthContext);
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // ✅ Profile Upload Function (Inside Navbar)
  const handleProfileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("profile", file);

    try {
      const { data } = await axios.post(
        "http://localhost:5000/api/auth/upload-profile",
        formData,
        { withCredentials: true }
      );

      if (data.success) {
        toast.success("Profile updated!");

        // 🔥 Update user in AuthContext
        updateProfilePic(data.profilePic);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error("Upload failed");
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
    setMobileMenuOpen(false);
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50 border-b border-gray-200">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">

          {/* LOGO */}
          <Link
            to="/"
            className="flex items-center space-x-2 text-gray-900 font-bold text-lg sm:text-xl hover:text-gray-700"
          >
            <svg
              className="w-7 h-7 sm:w-8 sm:h-8"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
            <span className="hidden sm:inline">Personal Notes</span>
            <span className="sm:hidden">Notes</span>
          </Link>

          {/* DESKTOP NAV */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <>
                {/* Profile Picture Upload */}
                <div className="relative">
                  <input
                    type="file"
                    id="profileUpload"
                    accept="image/*"
                    className="hidden"
                    onChange={handleProfileUpload}
                  />

                  <label htmlFor="profileUpload" className="cursor-pointer">
                    {user.profilePic ? (
                      <img
                        src={`http://localhost:5000/${user.profilePic}`}
                        alt="profile"
                        className="w-10 h-10 rounded-full object-cover border-2 border-gray-300 hover:border-gray-500 transition"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gray-900 flex items-center justify-center text-white font-bold hover:opacity-80 transition">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </label>
                </div>

                <span className="text-gray-900 text-sm font-medium">
                  {user.name}
                </span>

                <Link
                  to="/dashboard"
                  className="px-4 py-2 rounded-lg text-gray-700 hover:text-gray-900 hover:bg-gray-100"
                >
                  Dashboard
                </Link>

                <Link
                  to="/favorites"
                  className="px-4 py-2 rounded-lg text-yellow-600 hover:bg-yellow-100 hover:text-yellow-700 flex items-center gap-1"
                >
                  ⭐ Favorites
                </Link>

                <button
                  onClick={handleLogout}
                  className="bg-gray-900 hover:bg-gray-800 text-white px-5 py-2 rounded-lg shadow-sm hover:shadow-md"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-gray-700 hover:bg-gray-100 hover:text-gray-900 rounded-lg"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="bg-gray-900 hover:bg-gray-800 text-white px-5 py-2 rounded-lg shadow-sm hover:shadow-md"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          {/* MOBILE MENU BUTTON */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-gray-900 p-2 rounded-lg hover:bg-gray-100"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor">
              {mobileMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>

        </div>

        {/* MOBILE MENU */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4 border-t pt-4">
            {user ? (
              <div className="space-y-3">
                {/* Mobile Profile */}
                <div className="flex items-center space-x-3 bg-gray-100 p-3 rounded-lg">
                  <label htmlFor="profileUpload" className="cursor-pointer">
                    {user.profilePic ? (
                      <img
                        src={`http://localhost:5000/${user.profilePic}`}
                        alt="profile"
                        className="w-10 h-10 rounded-full object-cover border-2 border-gray-300"
                      />
                    ) : (
                      <div className="w-10 h-10 bg-gray-900 rounded-full flex items-center justify-center text-white font-semibold">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </label>
                  <span className="text-gray-900 font-medium">
                    Welcome, {user.name}
                  </span>
                </div>

                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-center px-4 py-3 rounded-lg hover:bg-gray-100"
                >
                  Dashboard
                </Link>

                <Link
                  to="/favorites"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-center px-4 py-3 rounded-lg hover:bg-yellow-100 text-yellow-700"
                >
                  ⭐ Favorites
                </Link>

                <button
                  onClick={handleLogout}
                  className="w-full bg-gray-900 hover:bg-gray-800 text-white px-4 py-3 rounded-lg shadow-sm"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <Link
                  to="/login"
                  className="block text-center px-4 py-3 rounded-lg hover:bg-gray-100"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="block bg-gray-900 text-center text-white px-4 py-3 rounded-lg hover:bg-gray-800"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        )}

      </div>
    </nav>
  );
};

export default Navbar;
