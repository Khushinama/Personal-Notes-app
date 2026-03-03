// import jwt from "jsonwebtoken";

// const protect = async (req, res, next) => {
//   try {
//     // ✅ Read token from cookie (not from header)
//     const token = req.cookies.token;

//     if (!token) {
//       return res.status(401).json({ success: false, message: "Not authorized, no token" });
//     }

//     // ✅ Verify token
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
//     req.user = decoded.id;

//     next();
//   } catch (error) {
//     return res.status(401).json({ success: false, message: "Invalid or expired token" });
//   }
// };

// export default protect;

// middleware/protect.js
import jwt from "jsonwebtoken";
// import userModel from "../models/userModel.js";

const protect = async (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ success: false, message: "Not authorized" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.id; // only ID
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: "Invalid token" });
  }
};


export default protect;