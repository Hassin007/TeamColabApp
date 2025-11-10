import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    channel: { type: mongoose.Schema.Types.ObjectId,
        ref: 'Channel',
        required: true },

    sender: { type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true },

    text: { type: String,
        required: true,
        maxLength: 2000 },

    parentMessage: { type: mongoose.Schema.Types.ObjectId,
        ref: 'Message',
        default: null },
        
    edited: { type: Boolean,
        default: false }
  },
  { timestamps: true }
);

export const Message = mongoose.model('Message', messageSchema);