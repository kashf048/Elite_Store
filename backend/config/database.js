import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// 🔧 Resolve current directory path
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ Load environment variables properly
dotenv.config({ path: path.join(__dirname, "../.env") });

// ✅ MongoDB Connection Function
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || process.env.MONGODB_URI;

    if (!mongoURI) {
      throw new Error("❌ MONGO_URI is missing in .env file");
    }

    // ✅ Try to connect to MongoDB Atlas
    const conn = await mongoose.connect(mongoURI, {
      
      
      serverSelectionTimeoutMS: 20000, // 20s
      socketTimeoutMS: 45000,
    });

    console.log(`✅ MongoDB Connected Successfully: ${conn.connection.host}`);
  } catch (error) {
    console.error("❌ Database Connection Error:", error.message);
    process.exit(1);
  }
};

// ✅ Mongoose Events for Debugging
mongoose.connection.on("connected", () => {
  console.log("🌐 Mongoose successfully connected to MongoDB Atlas");
});

mongoose.connection.on("error", (err) => {
  console.error("⚠️ Mongoose connection error:", err.message);
});

mongoose.connection.on("disconnected", () => {
  console.log("🔌 Mongoose disconnected");
});

// ✅ Graceful Shutdown (Ctrl+C or process stop)
process.on("SIGINT", async () => {
  await mongoose.connection.close();
  console.log("🛑 Mongoose connection closed through app termination");
  process.exit(0);
});

export default connectDB;
