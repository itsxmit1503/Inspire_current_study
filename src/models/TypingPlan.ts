import mongoose, { Schema, Model } from "mongoose";

export interface ITypingPlan {
  _id: mongoose.Types.ObjectId;
  title: string;
  durationDays: number;
  price: number;
  originalPrice: number;
  discountBadge?: string;
  isActive: boolean;
  isPopular: boolean;
  features: string[];
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const TypingPlanSchema = new Schema<ITypingPlan>(
  {
    title: { type: String, required: true, trim: true, maxlength: 80 },
    durationDays: { type: Number, required: true, min: 1, max: 1095 },
    price: { type: Number, required: true, min: 1, max: 50000 },
    originalPrice: { type: Number, required: true, min: 1, max: 100000 },
    discountBadge: { type: String, trim: true, maxlength: 40 },
    isActive: { type: Boolean, default: true, index: true },
    isPopular: { type: Boolean, default: false },
    features: [{ type: String, trim: true }],
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const TypingPlanModel: Model<ITypingPlan> =
  mongoose.models.TypingPlan ||
  mongoose.model<ITypingPlan>("TypingPlan", TypingPlanSchema);
