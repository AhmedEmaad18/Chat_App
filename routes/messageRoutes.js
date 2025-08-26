import express from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { sendMessage, getMessages } from "../controllers/messageController.js";
import { upload } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.post("/", authMiddleware, upload.single("image"), sendMessage);

router.get("/:conversationId", authMiddleware, getMessages);

export default router;
