import mongoose, { Schema } from 'mongoose';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import crypto from 'crypto'

const CONFIRM_WINDOW_HOURS = 24;

const userSchema = new Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/(?=.*\d)/, 'Username must contain at least one number'],
      index: true
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/,
        'Please provide a valid email'
      ]
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    avatar: { type: String },
    Notes: [{ type: Schema.Types.ObjectId, ref: 'Note' }],

    password: {
      type: String,
      required: [true, 'Password is required'],
      match: [
        /(?=.*[!@#$%^&*(),.?":{}|<>])/,
        'Password must contain at least one special character'
      ],
      minlength: [8, 'Password must be at least 8 characters long']
    },

    isConfirmed: {
      type: Boolean,
      default: false
    },
    confirmToken: {
      type: String,
      default: null,
      index: true // speeds up lookup when user clicks link
    },
    confirmExpires: {
      type: Date,
      default: () => Date.now() + CONFIRM_WINDOW_HOURS * 60 * 60 * 1000,
      index: { expireAfterSeconds: 0 } // TTL index – auto delete when date passes
    },

    refreshToken: { type: String },
    resetPasswordToken: { type: String, default: null },
    resetPasswordExpiry: { type: Date, default: null }
  },
  { timestamps: true }
);


userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    this.password = await bcrypt.hash(this.password, 10);
    next();
  } catch (err) {
    next(err);
  }
});


userSchema.pre('save', function (next) {
  if (this.isModified('isConfirmed') && this.isConfirmed) {
    this.confirmExpires = undefined; // cancel TTL
  }
  next();
});


userSchema.methods.isPasswordCorrect = async function (password) {
  return bcrypt.compare(password, this.password);
};

userSchema.methods.generateAccessToken = function () {
  return jwt.sign(
    {
      _id: this._id,
      email: this.email,
      username: this.username,
      fullName: this.fullName
    },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRY }
  );
};


userSchema.methods.generateRefreshToken = function () {
  return jwt.sign(
    { _id: this._id },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRY }
  );
};


userSchema.methods.generateConfirmToken = function () {
  const token = crypto.randomBytes(32).toString('hex');
  this.confirmToken = token;
  this.confirmExpires = Date.now() + CONFIRM_WINDOW_HOURS * 60 * 60 * 1000;
  return token;
};

export const User = mongoose.model('User', userSchema);