// src/server.js
import http from "http";
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { Server } from "socket.io";
import Conversation from "./models/Conversation.js"; 

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }, 
});

let onlineUsers = new Map();
io.on("connection", (socket) => {
  console.log("🔌 User connected:", socket.id);

  socket.on("addUser", (userId) => {
    onlineUsers.set(userId, socket.id);
    console.log("Online users:", onlineUsers);
  });

  socket.on("sendMessage", ({ senderId, receiverId, text, imageUrl, conversationId }) => {
    const msgData = {
      senderId,
      receiverId,
      text,
      imageUrl,
      conversationId,
      createdAt: new Date(),
    };

    const receiverSocketId = onlineUsers.get(receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("getMessage", msgData);
    }
  });

  socket.on("newConversation", async (conversation) => {
  try {
    const populatedConv = await Conversation.findById(conversation._id)
      .populate("participants", "username");

    populatedConv.participants.forEach((p) => {
      const receiverSocketId = onlineUsers.get(p._id.toString());
      if (receiverSocketId && receiverSocketId !== socket.id) {
        io.to(receiverSocketId).emit("getConversation", populatedConv);
      }
    });
  } catch (err) {
    console.error(err);
  }
});


  socket.on("disconnect", () => {
    console.log("🔌 User disconnected:", socket.id);
    onlineUsers.forEach((value, key) => {
      if (value === socket.id) onlineUsers.delete(key);
    });
  });
});


connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
});
