import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js"; // أضف هذا السطر

export const createConversation = async (req, res) => {
  try {
    const { receiverId } = req.body;

    const existingConv = await Conversation.findOne({
      participants: { $all: [req.user.id, receiverId] },
    });

    if (existingConv) return res.json(existingConv);

    const newConv = new Conversation({
      participants: [req.user.id, receiverId],
    });

    await newConv.save();
    const populatedConv = await Conversation.findById(newConv._id).populate(
      "participants",
      "username email"
    );
    res.status(201).json(populatedConv);
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};

// export const getUserConversations = async (req, res) => {
//   try {
//     const conversations = await Conversation.find({
//     participants: req.user.id,
//   }).populate("participants", "username email");
//     res.json(conversations);
//   } catch (err) {
//     res.status(500).json({ msg: "Server error", error: err.message });
//   }
// };
export const get_UserConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({
      participants: req.user.id,
    }).populate("participants", "username email").lean(); // lean() لتقدر تعدل على الـ objects بسهولة

    // أضف آخر رسالة لكل محادثة
    for (let conv of conversations) {
      const lastMsg = await Message.findOne({ conversationId: conv._id })
        .sort({ createdAt: -1 })
        .lean();
      conv.lastMessage = lastMsg || null;
    }

    res.json(conversations);
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};