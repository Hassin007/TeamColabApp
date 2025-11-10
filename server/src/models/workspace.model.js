import mongoose from 'mongoose';

const workspaceSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, trim: true, maxLength: 50 },
    description: { type: String, trim: true, maxLength: 200 },
    avatar:      { type: String, default: '' },           // Cloudinary public_id
    owner:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    inviteCode:  { type: String, required: true, unique: true, length: 6 },
    memberCount: { type: Number, default: 1 },
    maxMembers:  { type: Number, default: 20 }
  },
  { timestamps: true }
);

export const Workspace = mongoose.model('Workspace', workspaceSchema);