import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  email: string;
  password?: string;
  name: string;
  balance: number;
  createdAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      default: "User",
    },
    balance: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Prevent mongoose from recompiling the model upon HMR in dev
export default mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
