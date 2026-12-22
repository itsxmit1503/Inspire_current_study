import mongoose, { Schema, Model } from "mongoose";

export interface IQuiz {
  _id: mongoose.Types.ObjectId;
  topicTag: string;
  quizDate?: string;
  questionHi: string;
  questionEn: string;
  options: { hi: string; en: string }[];
  correctIndex: number;
  explanationHi: string;
  explanationEn: string;
  active: boolean;
  createdAt: Date;
}

const QuizSchema = new Schema<IQuiz>(
  {
    topicTag: { type: String, required: true, trim: true },
    quizDate: { type: String, trim: true, default: "" },
    questionHi: { type: String, required: true, trim: true },
    questionEn: { type: String, required: true, trim: true },
    options: [
      {
        hi: { type: String, required: true, trim: true },
        en: { type: String, required: true, trim: true },
      },
    ],
    correctIndex: { type: Number, required: true, min: 0, max: 3 },
    explanationHi: { type: String, required: true, trim: true },
    explanationEn: { type: String, required: true, trim: true },
    active: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const QuizModel: Model<IQuiz> =
  mongoose.models.Quiz || mongoose.model<IQuiz>("Quiz", QuizSchema);
