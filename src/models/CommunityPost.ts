import mongoose, { Schema, Model } from "mongoose";

export interface ICommunityPost {
  _id: mongoose.Types.ObjectId;
  captionHi: string;
  captionEn: string;
  images: string[];
  status: "Published" | "Scheduled" | "Archived";
  scheduledAt?: Date;
  reactions: number;
  createdAt: Date;
  updatedAt: Date;
}

const CommunityPostSchema = new Schema<ICommunityPost>(
  {
    captionHi: { type: String, required: true, trim: true, maxlength: 1200 },
    captionEn: { type: String, required: true, trim: true, maxlength: 1200 },
    images: [{ type: String, trim: true }],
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
