import mongoose, { Schema, Model } from "mongoose";

export type ExamAlertType =
  | "Latest Job"
  | "Admit Card"
  | "Result"
  | "Answer Key"
  | "Syllabus";

export interface IExam {
  _id: mongoose.Types.ObjectId;
  slug?: string;
  examName: string;
  conductingBody: string;
  alertType: ExamAlertType;
  status: "Open" | "Notification Soon" | "Upcoming" | "Closed";
  statusHi: string;
  expectedDate: string;
  categoryTag: string;
  qualifications: ("8th Pass" | "10th Pass" | "12th Pass" | "ITI Pass" | "Graduate")[];
  // Important Dates
  startDate?: string;
  lastDateToApply?: string;
  feeLastDate?: string;
  correctionDate?: string;
  examDate?: string;
  admitCardDate?: string;
  resultDate?: string;
  // Fee & Vacancy
  feeGenObcEws?: string;
  feeScStFemale?: string;
  paymentMode?: string;
  totalPosts?: string;
  ageLimit?: string;
  eligibilityNote?: string;
  // Extras & Links
  documentsRequired?: string[];
  applyOnlineUrl?: string;
  notificationPdfUrl?: string;
  syllabusPdfUrl?: string;
  officialWebsiteUrl?: string;
  admitCardUrl?: string;
  resultUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ExamSchema = new Schema<IExam>(
  {
    slug: { type: String, trim: true, sparse: true },
    examName: { type: String, required: true, trim: true },
    conductingBody: { type: String, required: true, trim: true },
    alertType: {
      type: String,
      enum: ["Latest Job", "Admit Card", "Result", "Answer Key", "Syllabus"],
      default: "Latest Job",
    },
    status: {
      type: String,
      enum: ["Open", "Notification Soon", "Upcoming", "Closed"],
      default: "Upcoming",
    },
    statusHi: { type: String, required: true, trim: true },
    expectedDate: { type: String, required: true, trim: true },
    categoryTag: { type: String, required: true, trim: true },
    qualifications: [
      {
        type: String,
        enum: ["8th Pass", "10th Pass", "12th Pass", "ITI Pass", "Graduate"],
      },
    ],
    startDate: { type: String, trim: true, default: "" },
    lastDateToApply: { type: String, trim: true, default: "" },
    feeLastDate: { type: String, trim: true, default: "" },
    correctionDate: { type: String, trim: true, default: "" },
    examDate: { type: String, trim: true, default: "" },
    admitCardDate: { type: String, trim: true, default: "" },
    resultDate: { type: String, trim: true, default: "" },
    feeGenObcEws: { type: String, trim: true, default: "" },
    feeScStFemale: { type: String, trim: true, default: "" },
    paymentMode: { type: String, trim: true, default: "" },
    totalPosts: { type: String, trim: true, default: "" },
    ageLimit: { type: String, trim: true, default: "" },
    eligibilityNote: { type: String, trim: true, default: "" },
    documentsRequired: [{ type: String, trim: true }],
    applyOnlineUrl: { type: String, trim: true, default: "" },
    notificationPdfUrl: { type: String, trim: true, default: "" },
    syllabusPdfUrl: { type: String, trim: true, default: "" },
    officialWebsiteUrl: { type: String, trim: true, default: "" },
    admitCardUrl: { type: String, trim: true, default: "" },
    resultUrl: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

export const ExamModel: Model<IExam> =
  mongoose.models.Exam || mongoose.model<IExam>("Exam", ExamSchema);
