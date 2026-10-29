import mongoose from "mongoose";

let connectionPromise;

export const connectDB = async () => {
    if (mongoose.connection.readyState === 1) return;
    if (!process.env.MONGODB_CONNECTIONSTRING) {
        throw new Error("MONGODB_CONNECTIONSTRING is not configured");
    }

    // Reuse one in-flight connection across concurrent requests in serverless.
    if (mongoose.connection.readyState !== 2) connectionPromise = undefined;
    if (!connectionPromise) {
        connectionPromise = mongoose.connect(process.env.MONGODB_CONNECTIONSTRING)
            .then(() => {
                console.log("MongoDB connected");
                return mongoose.connection;
            })
            .catch((error) => {
                connectionPromise = undefined;
                console.error("Error connecting to MongoDB:", error.message);
                throw error;
            });
    }
    await connectionPromise;
}
