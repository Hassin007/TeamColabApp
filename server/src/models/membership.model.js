import mongoose from 'mongoose';

const membershipSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true },
    workspace: { type: mongoose.Schema.Types.ObjectId,
        ref: 'Workspace',
        required: true },
    role: { type: String,
        enum: ['owner', 'member', 'admin'],
        required: true }
  },
  { timestamps: true }
);

// one user – one workspace record
membershipSchema.index({ user: 1, workspace: 1 }, { unique: true });

export const Membership = mongoose.model('Membership', membershipSchema);