import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = createServer(app);
const io = new Server(server);
const port = 4000;

app.use(express.static(path.join(__dirname, "public")));

let users = {};

io.on("connection", (socket) => {
  socket.on("new-user", (username) => {
      if (Object.values(users).includes(username)) {
    socket.emit("username-exists", username);
     socket.disconnect();
    return;
  }
    users[socket.id] = username;
    socket.broadcast.emit("user-joined", username);
    io.emit("update-user-list", Object.values(users));
  });

  socket.on("send", (message) => {
    socket.broadcast.emit("receive", {
      name: users[socket.id],
      message: message,
    });
  });

  socket.on("disconnect", () => {
    const username = users[socket.id];
    delete users[socket.id];
    socket.broadcast.emit("left", username);
    io.emit("update-user-list", Object.values(users));
  });
});

server.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
