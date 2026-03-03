import express from 'express'
import { checkAuth, isAuthenticated, login, logout, register, resetPassword, sendResetOtp, sendVerifyOtp, uploadProfilePic, verifyEmail } from '../controller/authController.js'
import protect from '../middleware/authMiddleware.js'
import { uploadProfile } from '../config/multerConfig.js'

const authRouter = express.Router()

authRouter.post('/register', register)
authRouter.post('/login', login)
authRouter.post('/logout', logout)
authRouter.get('/check-auth', protect,checkAuth);
authRouter.post('/send-verify-otp',sendVerifyOtp);
authRouter.post('/verify-account', verifyEmail);
authRouter.post('/is-auth', protect, isAuthenticated);
authRouter.post('/send-reset-otp', sendResetOtp);
authRouter.post('/reset-password', resetPassword);

authRouter.post('/upload-profile', protect, uploadProfile.single('profile'), uploadProfilePic)


export default authRouter;