import mongoose from 'mongoose';

const fileSchema = new mongoose.Schema(
  {
    folder: { type: mongoose.Schema.Types.ObjectId,
        ref: 'Folder',
        required: true },
    name: { type: String,
        required: true },
    description: { type: String,
        trim: true,
        maxLength: 500 },
    todo: { type: String,
        trim: true,
        maxLength: 200 },
    deadline: { type: Date },
    done: { type: Boolean,
        default: false },
    assignees: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    public_id: { type: String, required: true },   // Cloudinary / S3 key
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: true }
);

// free text search index (MongoDB native)
fileSchema.index({ name: 'text', description: 'text', todo: 'text' });

export const File = mongoose.model('File', fileSchema);