import mongoose, { Schema, Model } from "mongoose";

export interface IVideoClass {
  _id: mongoose.Types.ObjectId;
  slug?: string;
  youtubeId: string;
  youtubeUrl: string;
  thumbnailUrl: string;
  titleHi: string;
  titleEn: string;
  tag: string;
  language: string;
  duration: string;
  publishedLabel: string;
  instructor: string;
  descriptionHi: string;
  descriptionEn: string;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const VideoClassSchema = new Schema<IVideoClass>(
  {
    slug: { type: String, trim: true, unique: true, sparse: true },
    youtubeId: { type: String, required: true, trim: true },
    youtubeUrl: { type: String, required: true, trim: true },
    thumbnailUrl: { type: String, required: true, trim: true },
    titleHi: { type: String, required: true, trim: true },
    titleEn: { type: String, required: true, trim: true },
    tag: { type: String, default: "YouTube Class", trim: true },
    language: { type: String, default: "Hindi", trim: true },
    duration: { type: String, default: "15:00", trim: true },
    publishedLabel: { type: String, default: "New", trim: true },
    instructor: {
      type: String,
      default: "Inspire Current Study (@ics72)",
      trim: true,
    },
    descriptionHi: { type: String, required: true, trim: true },
    descriptionEn: { type: String, required: true, trim: true },
    published: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const VideoClassModel: Model<IVideoClass> =
  mongoose.models.VideoClass ||
  mongoose.model<IVideoClass>("VideoClass", VideoClassSchema);
