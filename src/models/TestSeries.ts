import mongoose, { Schema, Model } from "mongoose";

export interface ITestSeries {
  _id: mongoose.Types.ObjectId;
  titleEn: string;
  titleHi: string;
  examCategory: string;
  descriptionEn?: string;
  descriptionHi?: string;
  testCount: number;
  durationMinutes: number;
  isPro: boolean;
  targetUrl?: string;
  sortOrder: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TestSeriesSchema = new Schema<ITestSeries>(
  {
    titleEn: { type: String, required: true, trim: true, maxlength: 160 },
    titleHi: { type: String, required: true, trim: true, maxlength: 160 },
    examCategory: { type: String, required: true, trim: true, maxlength: 60 },
    descriptionEn: { type: String, default: "", trim: true, maxlength: 400 },
    descriptionHi: { type: String, default: "", trim: true, maxlength: 400 },
    testCount: { type: Number, required: true, min: 1, max: 500, default: 10 },
    durationMinutes: {
      type: Number,
      required: true,
      min: 5,
      max: 300,
      default: 60,
    },
    isPro: { type: Boolean, default: false, index: true },
    targetUrl: { type: String, default: "/quiz", trim: true, maxlength: 300 },
    sortOrder: { type: Number, default: 0 },
    active: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const TestSeriesModel: Model<ITestSeries> =
  mongoose.models.TestSeries ||
  mongoose.model<ITestSeries>("TestSeries", TestSeriesSchema);
