import mongoose, { Schema, Model } from "mongoose";

export interface IUser {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  phone?: string;
  passwordHash: string;
  role: "user" | "admin";
  isVerified: boolean;
  totpSecret?: string;
  isTotpEnabled: boolean;
  tokenVersion: number;
  resetOtpHash?: string;
  resetOtpExpiresAt?: Date;
  resetOtpAttempts?: number;
  typingSubscription?: {
    planTitle: string;
    planId?: string;
    status: "active" | "pending_upi" | "expired";
    expiresAt?: Date;
    paymentRef?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    phone: { type: String, trim: true, maxlength: 20 },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    isVerified: { type: Boolean, default: false },
    totpSecret: { type: String, select: false },
    isTotpEnabled: { type: Boolean, default: false },
    tokenVersion: { type: Number, default: 0 },
    resetOtpHash: { type: String, select: false },
    resetOtpExpiresAt: { type: Date, select: false },
    resetOtpAttempts: { type: Number, default: 0, select: false },
    typingSubscription: {
      planTitle: { type: String, trim: true },
      planId: { type: String, trim: true },
      status: {
        type: String,
        enum: ["active", "pending_upi", "expired"],
      },
      expiresAt: { type: Date },
      paymentRef: { type: String, trim: true },
    },
  },
  { timestamps: true }
);

export const UserModel: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
