import mongoose, { Schema, Model } from "mongoose";

export interface ISiteSettings {
  _id: mongoose.Types.ObjectId;
  key: string;
  email: string;
  telegramUrl: string;
  youtubeUrl: string;
  instagramUrl: string;
  whatsappChannelUrl: string;
  tickerHeadlines: string[];
  updatedAt: Date;
}

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    key: { type: String, default: "default", unique: true },
    email: {
      type: String,
      default: "Inspirecurrentstudy01@gmail.com",
      trim: true,
    },
    telegramUrl: {
      type: String,
      default: "https://t.me/InspireCurrentStudy",
      trim: true,
    },
    youtubeUrl: {
      type: String,
      default: "https://youtube.com/@ics72",
      trim: true,
    },
    instagramUrl: {
      type: String,
      default: "https://www.instagram.com/inspire_current_study01/",
      trim: true,
    },
    whatsappChannelUrl: { type: String, default: "", trim: true },
    tickerHeadlines: [{ type: String, trim: true }],
  },
  { timestamps: true }
);

export const SiteSettingsModel: Model<ISiteSettings> =
  mongoose.models.SiteSettings ||
  mongoose.model<ISiteSettings>("SiteSettings", SiteSettingsSchema);
