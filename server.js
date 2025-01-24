const express = require("express");
const cors = require("cors");
const http = require("http");
const socketIo = require("socket.io");
const dotenv = require("dotenv");

dotenv.config();
dotenv.config({ path: "./config/config.env", override: false });

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

app.use(cors({
  origin: process.env.CORS_ORIGIN || "*",
}));
app.use(express.json({ limit: "30mb" }));
app.use(express.urlencoded({ limit: "30mb", extended: true }));

const PORT = process.env.PORT || 8000;

const loginRouter = require("./routes/loginRouter.js");
const AboutRouter = require("./routes/aboutRouter.js");
const AssignRouter = require("./routes/beatRouter.js");
const ReportRouter = require("./routes/reportRouter.js");

app.use("/logins", loginRouter);
app.use("/about", AboutRouter);
app.use("/assign", AssignRouter);
app.use("/report", ReportRouter);
app.get("/", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.use((err, req, res, next) => {
  console.error("Request error:", err.message);
  res.status(err.status || 500).json({ error: "Internal server error" });
});

io.on("connection", (socket) => {
  console.log(`Socket connected: ${socket.id}`);

  socket.on("workerLocation", (data) => {
    const { workerId, latitude, longitude, beat } = data;
    if (!workerId || typeof latitude !== "number" || typeof longitude !== "number") {
      socket.emit("workerLocationError", { error: "Invalid location data" });
      return;
    }

    locations[workerId] = {
      value: { latitude, longitude },
      label: String(beat),
    };

    socketToWorkerMap[socket.id] = workerId;
  });

  socket.on("disconnect", () => {
    const workerId = socketToWorkerMap[socket.id];
    if (workerId) {
      delete locations[workerId];
      delete socketToWorkerMap[socket.id];
    }
  });
});

setInterval(() => {
  io.emit("currentLocations", locations);
}, 5000);

const locations = {};
const socketToWorkerMap = {};

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Server listening on port ${PORT} (${process.env.NODE_ENV || "development"})`);
  });
}

module.exports = { app, server, io };
