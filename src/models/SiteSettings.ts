import mongoose, { Schema, Model } from "mongoose";

export interface ITickerItem {
  id: string;
  text: string;
  link: string;
  enabled: boolean;
}

export interface ISectionVisibility {
  news: boolean;
  community: boolean;
  monthly: boolean;
  ebooks: boolean;
  videos: boolean;
  quiz: boolean;
  typingSpotlight: boolean;
  testSeries?: boolean;
  exams: boolean;
}

export interface ISiteSettings {
  _id: mongoose.Types.ObjectId;
  key: string;
  email: string;
  telegramUrl: string;
  youtubeUrl: string;
  instagramUrl: string;
  whatsappChannelUrl: string;
  upiId: string;
  upiQrUrl: string;
  tickerHeadlines: string[];
  tickerItems: ITickerItem[];
  bottomDisclaimerEnabled?: boolean;
  bottomDisclaimerEn?: string;
  bottomDisclaimerHi?: string;
  sectionVisibility: ISectionVisibility;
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
      default: "https://www.youtube.com/channel/UCArGMgkXuNoW4Y0u9SgRW4w",
      trim: true,
    },
    instagramUrl: {
      type: String,
      default: "https://www.instagram.com/inspire_current_study01/",
      trim: true,
    },
    whatsappChannelUrl: { type: String, default: "", trim: true },
    upiId: { type: String, default: "", trim: true },
    upiQrUrl: { type: String, default: "", trim: true },
    tickerHeadlines: [{ type: String, trim: true }],
    tickerItems: [
      {
        id: { type: String, required: true },
        text: { type: String, required: true, trim: true },
        link: { type: String, default: "/#today", trim: true },
        enabled: { type: Boolean, default: true },
      },
    ],
    bottomDisclaimerEnabled: { type: Boolean, default: true },
    bottomDisclaimerEn: { type: String, default: "", trim: true },
    bottomDisclaimerHi: { type: String, default: "", trim: true },
    sectionVisibility: {
      news: { type: Boolean, default: true },
      community: { type: Boolean, default: true },
      monthly: { type: Boolean, default: true },
      ebooks: { type: Boolean, default: true },
      videos: { type: Boolean, default: true },
      quiz: { type: Boolean, default: true },
      typingSpotlight: { type: Boolean, default: true },
      testSeries: { type: Boolean, default: true },
      exams: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

export const SiteSettingsModel: Model<ISiteSettings> =
  mongoose.models.SiteSettings ||
  mongoose.model<ISiteSettings>("SiteSettings", SiteSettingsSchema);
