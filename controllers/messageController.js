import Message from "../models/Message.js";
export const sendMessage = async (req, res) => {
  try {
    const { conversationId, senderId, receiverId, text } = req.body;
    let imageUrl = "";

    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    const newMessage = new Message({
      conversationId,
      sender: senderId,
      text,
      imageUrl,
    });

    await newMessage.save();

    const msgData = {
      _id: newMessage._id,
      conversationId,
      senderId,
      receiverId,
      text,
      imageUrl,
      createdAt: newMessage.createdAt,
    };

    res.status(201).json(msgData);
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};


export const getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;

    const messages = await Message.find({ conversationId })
      .populate("sender", "username email")
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};
