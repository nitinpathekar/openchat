const buffer = require("buffer");
if (!buffer.SlowBuffer) {
  buffer.SlowBuffer = buffer.Buffer;
}

const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");
const dns = require("dns"); 

dns.setDefaultResultOrder("ipv4first");
dns.setServers(["8.8.8.8", "8.8.4.4"]);
const app = express();
const posts = require("./routes/posts");
const users = require("./routes/users");
const comments = require("./routes/comments");

dotenv.config();
if (!process.env.TOKEN_KEY) {
  process.env.TOKEN_KEY = "studentforum_jwt_secret_key_2026_super_secure";
}

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/studentforum";

mongoose
  .connect(MONGO_URI, {
    serverSelectionTimeoutMS: 5000,
  })
  .then(() => console.log("MongoDB connected successfully"))
  .catch((err) => {
    console.error("MongoDB connection notice:");
    console.error(err.message || err);
    console.error("Note: If using MongoDB Atlas or local MongoDB, check your MONGO_URI in .env");
  });

app.use(express.json());
app.use(cors());

app.use("/api/posts", posts);
app.use("/api/users", users);
app.use("/api/comments", comments);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "Student Reddit Forum API" });
});

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "client/build")));
  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "client/build", "index.html"));
  });
} else {
  app.get("/", (req, res) => {
    res.send("Discussion Forum API is running...");
  });
}

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
