import mongoose, { Schema, Model } from "mongoose";

export interface IEbook {
  _id: mongoose.Types.ObjectId;
  slug?: string;
  kind: "monthly" | "ebook";
  subjectTag: string;
  titleHi: string;
  titleEn: string;
  subtitle: string;
  issueNumber?: string;
  monthEn?: string;
  monthHi?: string;
  year?: string;
  languageTag: string;
  pages: number;
  fileSize: string;
  isPaid: boolean;
  priceInr: number;
  coverImageUrl?: string;
  coverPublicId?: string;
  previewImages?: string[];
  pdfUrl: string;
  filePublicId?: string;
  fileResourceType?: "raw" | "image";
  fileDeliveryType?: "upload" | "authenticated" | "private";
  topicsHi: string[];
  topics: string[];
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const EbookSchema = new Schema<IEbook>(
  {
    slug: { type: String, trim: true, unique: true, sparse: true },
    kind: {
      type: String,
      enum: ["monthly", "ebook"],
      default: "ebook",
      index: true,
    },
    subjectTag: { type: String, required: true, trim: true },
    titleHi: { type: String, required: true, trim: true },
    titleEn: { type: String, required: true, trim: true },
    subtitle: { type: String, default: "", trim: true },
    issueNumber: { type: String, trim: true },
    monthEn: { type: String, trim: true },
    monthHi: { type: String, trim: true },
    year: { type: String, trim: true },
    languageTag: { type: String, default: "Hindi + English", trim: true },
    pages: { type: Number, default: 60, min: 1 },
    fileSize: { type: String, default: "3.5 MB", trim: true },
    isPaid: { type: Boolean, default: false },
    priceInr: { type: Number, default: 0, min: 0 },
    coverImageUrl: { type: String, trim: true },
    coverPublicId: { type: String, trim: true },
    previewImages: [{ type: String, trim: true }],
    pdfUrl: { type: String, required: true, trim: true },
    filePublicId: { type: String, trim: true },
    fileResourceType: {
      type: String,
      enum: ["raw", "image"],
      default: "raw",
    },
    fileDeliveryType: {
      type: String,
      enum: ["upload", "authenticated", "private"],
      default: "upload",
    },
    topicsHi: [{ type: String, trim: true }],
    topics: [{ type: String, trim: true }],
    published: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const EbookModel: Model<IEbook> =
  mongoose.models.Ebook || mongoose.model<IEbook>("Ebook", EbookSchema);
