import mongoose from 'mongoose';

const folderSchema = new mongoose.Schema(
  {
    channel: { type: mongoose.Schema.Types.ObjectId,
        ref: 'Channel',
        required: true },
    name: { type: String,
        required: true,
        trim: true },
    parent: { type: mongoose.Schema.Types.ObjectId,
        ref: 'Folder',
        default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true }
  },
  { timestamps: true }
);

export const Folder = mongoose.model('Folder', folderSchema);