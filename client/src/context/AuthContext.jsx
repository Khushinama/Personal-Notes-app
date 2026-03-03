// src/context/AuthContext.jsx
import { createContext, useState, useEffect } from "react";
import axios from "axios";

export const AuthContext = createContext();


axios.defaults.withCredentials = true;
axios.defaults.baseURL = "http://localhost:5000";   
export const AuthProvider = ({ children }) => {
  
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);  
  

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data } = await axios.get("/api/auth/check-auth");
        setUser(data.user);
      } catch (err) {
        setUser(null);
      } finally{
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  // ---- 3. Login – backend sets httpOnly cookie, we only store the user object ----
  const login = async (email, password) => {
    const { data } = await axios.post("/api/auth/login", { email, password });
    setUser(data.user);               // <-- triggers redirect in Login page
    return data.user;
  };

  // ---- 4. Register – same pattern ----
 const register = async (name, email, password) => {
    const { data } = await axios.post("/api/auth/register", {
        name,
        email,
        password,
    });
    return data.user;
};


const updateProfilePic = (url) => {
  setUser((prev) => ({ ...prev, profilePic: url }));
};

  // ---- 5. Logout – clear cookie + state ----
  const logout = async () => {
    try {
      await axios.post("/api/auth/logout");
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout,setUser, updateProfilePic }}>
      {/* Wait for the initial auth check before rendering routes */}
      {!loading && children}
    </AuthContext.Provider>
  );
};