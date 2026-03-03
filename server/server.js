import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import dotenv from 'dotenv'
import connectDb from './config/mongodb.js'
import authRouter from './routes/authRoutes.js'
import noteRouter from './routes/noteRoutes.js'

// Load environment variables
dotenv.config()

const app = express()

// Middlewares
app.use(express.json())
app.use(cors({
  origin: 'http://localhost:5173', // frontend url add kar dena production me
  credentials: true
}))
app.use(cookieParser())

// Connect to DB
await connectDb()

// Test Route
app.get('/', (req, res) => {
  res.send('API is running...')
})


app.use('/api/auth',authRouter)
app.use('/api/note',noteRouter)

app.use("/uploads", express.static("uploads"));

// Server Listen
const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`✅ Server started at port: ${PORT}`))
