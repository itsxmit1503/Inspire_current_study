import mongoose, { Schema, Model } from "mongoose";

export interface ICommunityPost {
  _id: mongoose.Types.ObjectId;
  category: "Inspiration" | "Akashvani" | "Exam Alert" | "Current Affairs";
  captionHi: string;
  captionEn: string;
  images: string[];
  imagePublicIds?: string[];
  status: "Published" | "Scheduled" | "Archived";
  scheduledAt?: Date;
  reactions: number;
  createdAt: Date;
  updatedAt: Date;
}

const CommunityPostSchema = new Schema<ICommunityPost>(
  {
    category: {
      type: String,
      enum: ["Inspiration", "Akashvani", "Exam Alert", "Current Affairs"],
      default: "Current Affairs",
      index: true,
    },
    captionHi: { type: String, required: true, trim: true, maxlength: 1200 },
    captionEn: { type: String, required: true, trim: true, maxlength: 1200 },
    images: [{ type: String, trim: true }],
    imagePublicIds: [{ type: String, trim: true }],
    status: {
      type: String,
      enum: ["Published", "Scheduled", "Archived"],
      default: "Published",
      index: true,
    },
    scheduledAt: { type: Date },
    reactions: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

export const CommunityPostModel: Model<ICommunityPost> =
  mongoose.models.CommunityPost ||
  mongoose.model<ICommunityPost>("CommunityPost", CommunityPostSchema);
