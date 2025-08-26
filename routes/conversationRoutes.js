import express from "express";
import { createConversation,get_UserConversations } from "../controllers/conversationController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", authMiddleware, createConversation);
router.get("/user", authMiddleware, get_UserConversations);

export default router;
