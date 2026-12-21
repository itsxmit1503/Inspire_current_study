import mongoose, { Schema, Model } from "mongoose";

export type CouponScope = "all" | "ebooks" | "typing" | "selected";

export interface ICoupon {
  _id: mongoose.Types.ObjectId;
  code: string;
  discountType: "percent" | "flat";
  discountPercent: number;
  flatOffInr: number;
  scope: CouponScope;
  selectedItemIds: string[];
  validUntil: Date;
  isActive: boolean;
  requireCouponBeforeCheckout: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CouponSchema = new Schema<ICoupon>(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: 24,
    },
    discountType: {
      type: String,
      enum: ["percent", "flat"],
      default: "percent",
    },
    discountPercent: { type: Number, default: 20, min: 0, max: 90 },
    flatOffInr: { type: Number, default: 0, min: 0, max: 10000 },
    scope: {
      type: String,
      enum: ["all", "ebooks", "typing", "selected"],
      default: "all",
    },
    selectedItemIds: [{ type: String, trim: true }],
    validUntil: { type: Date, required: true },
    isActive: { type: Boolean, default: true, index: true },
    requireCouponBeforeCheckout: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const CouponModel: Model<ICoupon> =
  mongoose.models.Coupon || mongoose.model<ICoupon>("Coupon", CouponSchema);
