const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const { loadEnvFromFile } = require("./utils/loadEnv");
const authRoutes = require("./routes/auth");
const storyRoutes = require("./routes/stories");

loadEnvFromFile();

const app = express();

const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";
const allowedOrigins = new Set([
  FRONTEND_URL,
  "http://localhost:5173",
  "http://localhost:5174"
]);

app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser tools (no Origin header) and approved frontend origins.
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    }
  })
);
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/ai_story_platform";

app.get("/api/health", (req, res) => {
  res.json({
    message: "AI Story Platform backend is running",
    status: "ok"
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/stories", storyRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({
    message: err.message || "Internal server error"
  });
});

async function startServer() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("MongoDB connected");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error("Startup failed:", err.message);
    process.exit(1);
  }
}

startServer();
