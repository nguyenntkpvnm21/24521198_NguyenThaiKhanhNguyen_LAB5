import mongoose from 'mongoose';

const chatMessageSchema = new mongoose.Schema(
  {
    roomId: { type: String, required: true },
    text: { type: String, required: true, trim: true, maxlength: 500 },
    senderUid: { type: String, required: true },
    senderName: { type: String, required: true },
    role: { type: String, enum: ['member', 'agent'], default: 'member' },
  },
  { timestamps: true },
);

chatMessageSchema.index({ roomId: 1, createdAt: -1 });

export default mongoose.model('ChatMessage', chatMessageSchema);