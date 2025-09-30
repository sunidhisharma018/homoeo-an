import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String },
    email: { type: String, required: true },
    password: { type: String }, // null for Google users
    phone: { type: String },
    googleId: { type: String }, // for Google accounts
    avatar: { type: String },
  },
  { timestamps: true }
);

// Hash password only if not null

const User = mongoose.model("User", userSchema);
export default User;
