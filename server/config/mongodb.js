import mongoose from "mongoose";

const connectDb = async () => {

    mongoose.connection.on('connected', () => {
        console.log("Database connected");
    });

    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("MongoDB Connected Successfully");
    } catch (error) {
        console.log("MongoDB Connection Error:", error);
    }

};

export default connectDb;
