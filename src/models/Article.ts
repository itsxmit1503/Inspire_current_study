import mongoose, { Schema, Model } from "mongoose";

export interface IArticle {
  _id: mongoose.Types.ObjectId;
  slug: string;
  category:
    | "National"
    | "Economy"
    | "MP Special"
    | "Science"
    | "Sports"
    | "International";
  dateLabelHi: string;
  dateLabelEn: string;
  readingTimeMin: number;
  headlineHi: string;
  headlineEn: string;
  summaryHi: string;
  summaryEn: string;
  bulletPointsHi: string[];
  bulletPointsEn: string[];
  examKeyPointHi: string;
  examKeyPointEn: string;
  relevantExams: string[];
  imageUrl?: string;
  coverPublicId?: string;
  source?: string;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ArticleSchema = new Schema<IArticle>(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    category: {
      type: String,
      enum: [
        "National",
        "Economy",
        "MP Special",
        "Science",
        "Sports",
        "International",
      ],
      required: true,
    },
    dateLabelHi: { type: String, required: true, trim: true },
    dateLabelEn: { type: String, required: true, trim: true },
    readingTimeMin: { type: Number, default: 2, min: 1, max: 30 },
    headlineHi: { type: String, required: true, trim: true },
    headlineEn: { type: String, required: true, trim: true },
    summaryHi: { type: String, required: true, trim: true },
    summaryEn: { type: String, required: true, trim: true },
    bulletPointsHi: [{ type: String, trim: true }],
    bulletPointsEn: [{ type: String, trim: true }],
    examKeyPointHi: { type: String, required: true, trim: true },
    examKeyPointEn: { type: String, required: true, trim: true },
    relevantExams: [{ type: String, trim: true }],
    imageUrl: { type: String, default: "", trim: true },
    coverPublicId: { type: String, default: "", trim: true },
    source: { type: String, default: "", trim: true },
    published: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const ArticleModel: Model<IArticle> =
  mongoose.models.Article || mongoose.model<IArticle>("Article", ArticleSchema);
