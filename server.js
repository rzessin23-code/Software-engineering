from pathlib import Path

server_code = r'''// server.js
// Node + Express backend for your Senior Project app

require("dotenv").config();

const express = require("express");
const path = require("path");
const helmet = require("helmet");
const cors = require("cors");
const morgan = require("morgan");

const app = express();

const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || "development";

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Basic health check
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Server is running",
    environment: NODE_ENV,
  });
});

// API status route
app.get("/api/status", (req, res) => {
  res.json({
    status: "ok",
    uptime: process.uptime(),
    memory: process.memoryUsage().rss,
    nodeVersion: process.version,
    environment: NODE_ENV,
  });
});

// Example API route
app.get("/api", (req, res) => {
  res.json({
    message: "API is working",
  });
});

// Serve React/Vite production build
const clientDistPath = path.join(__dirname, "client", "dist");

app.use(express.static(clientDistPath));

// IMPORTANT:
// Avoid app.get("*") or app.get("/*") if your Express version gives
// a path-to-regexp error. This fallback safely serves React routes.
app.use((req, res, next) => {
  if (req.path.startsWith("/api")) {
    return next();
  }

  res.sendFile(path.join(clientDistPath, "index.html"), (err) => {
    if (err) {
      next(err);
    }
  });
});

// 404 handler for API routes
app.use((req, res, next) => {
  res.status(404).json({
    error: "Not found",
    path: req.originalUrl,
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);

  res.status(500).json({
    error: "Internal server error",
    message: NODE_ENV === "development" ? err.message : "Something went wrong",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${NODE_ENV}`);
});
'''

path = Path("/mnt/data/server.js")
path.write_text(server_code)

path.as_posix()
