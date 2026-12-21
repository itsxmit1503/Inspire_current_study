import mongoose, { Schema, Model } from "mongoose";

export interface ICoupon {
  _id: mongoose.Types.ObjectId;
  code: string;
  discountPercent: number;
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
    discountPercent: { type: Number, required: true, min: 1, max: 90 },
    validUntil: { type: Date, required: true },
    isActive: { type: Boolean, default: true, index: true },
    requireCouponBeforeCheckout: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const CouponModel: Model<ICoupon> =
  mongoose.models.Coupon || mongoose.model<ICoupon>("Coupon", CouponSchema);
