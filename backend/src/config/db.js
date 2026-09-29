import mongoose from "mongoose";

export const connectDB = async () => {
    try {
        // Tránh tạo nhiều connection trong môi trường serverless
        if (mongoose.connection.readyState >= 1) return;
        await mongoose.connect(process.env.MONGODB_CONNECTIONSTRING);
        console.log("MongoDB connected");
    } catch (error) {
        // Không dùng process.exit(1) vì sẽ crash serverless function trên Vercel
        console.error("Error connecting to MongoDB:", error.message);
        throw error;
    }
}