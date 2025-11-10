import mongoose from 'mongoose';

const channelSchema = new mongoose.Schema(
  {
    workspace: { type: mongoose.Schema.Types.ObjectId,
        ref: 'Workspace',
        required: true },
    type: { type: String,
        enum: ['CHAT', 'FILES'],
        required: true },
    name: { type: String,
        required: true }
  },
  { timestamps: true }
);

export const Channel = mongoose.model('Channel', channelSchema);