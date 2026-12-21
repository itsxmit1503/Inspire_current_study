import mongoose, { Schema, Model } from "mongoose";

export interface IExam {
  _id: mongoose.Types.ObjectId;
  examName: string;
  conductingBody: string;
  status: "Open" | "Notification Soon" | "Upcoming";
  statusHi: string;
  expectedDate: string;
  categoryTag: string;
  qualifications: ("8th Pass" | "10th Pass" | "12th Pass" | "ITI Pass" | "Graduate")[];
  createdAt: Date;
  updatedAt: Date;
}

const ExamSchema = new Schema<IExam>(
  {
    examName: { type: String, required: true, trim: true },
    conductingBody: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["Open", "Notification Soon", "Upcoming"],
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
  },
  { timestamps: true }
);

export const ExamModel: Model<IExam> =
  mongoose.models.Exam || mongoose.model<IExam>("Exam", ExamSchema);
