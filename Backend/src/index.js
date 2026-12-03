const dns = require("dns");
dns.setServers(["8.8.8.8"]);
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/database.config");

const PORT = process.env.PORT;
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Start server
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();

// Routes
const authRoutes = require("./features/Auth/auth.routes");
const projectMemberRoutes = require("./features/project-members/project-member.routes");
const projectRoutes = require("./features/Projects/project.routes");
const taskRoutes = require("./features/tasks/task.routes");
const commentRoutes = require("./features/comments/comment.routes");
const userRoutes = require("./features/User/user.routes");

app.use("/api/auth", authRoutes);
app.use("/api/projects", projectMemberRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api", commentRoutes);
app.use("/api/users", userRoutes);