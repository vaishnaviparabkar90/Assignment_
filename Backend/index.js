import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./db.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import { handleAnalyze } from "./controllers/analysis.js";
import reportRoutes from "./routes/report.js"; 
dotenv.config();
connectDB();
const app = express();
app.use(cors());
app.use(express.json());
app.get("/", (req, res) => {
  res.send("API is running...");
});
app.use("/upload", uploadRoutes);
app.use("/analyze", handleAnalyze);
app.use("/report", reportRoutes);
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
