
const socket = io();
const username = localStorage.getItem("username");
const welcome = document.querySelector("#welcome");
const messageInput = document.querySelector("#input");
const sendBtn = document.querySelector("#btn");
const messageContainer = document.querySelector("#messages");

welcome.innerText = `Welcome, ${username}`;
socket.emit("new-user", username);

socket.on("username-exists", (name) => {
  alert(`Username "${name}" already exists online!`);
  localStorage.removeItem("username");
  window.location.href = "/";
});


sendBtn.addEventListener("click", () => {
  const msg = messageInput.value.trim();
  if (msg) {
    append(`You: ${msg}`, "right");
    socket.emit("send", msg);
    messageInput.value = "";
  }
});

const userListContainer = document.getElementById("users");

socket.on("update-user-list", (userList) => {
  userListContainer.innerHTML = ""; // clear old
  userList.forEach((user) => {
    const li = document.createElement("li");
    li.innerText = user;
    userListContainer.appendChild(li);
  });
});

socket.on("user-joined", (name) => {
  append(`${name} joined the chat`, "left");
});

socket.on("receive", (data) => {
  append(`${data.name}: ${data.message}`, "left");
});

socket.on("left", (name) => {
  append(`${name} left the chat`, "left");
});

function append(message, position) {
  const messageElement = document.createElement("div");
  messageElement.innerText = message;
  messageElement.classList.add("message", position);
  messageContainer.append(messageElement);
}
