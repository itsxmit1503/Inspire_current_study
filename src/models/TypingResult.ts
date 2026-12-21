import mongoose, { Schema, Model } from "mongoose";

export interface ITypingResult {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  examCategory: string;
  passageTitle: string;
  language: "en" | "hi";
  durationSec: number;
  grossWpm: number;
  netWpm: number;
  accuracyPct: number;
  totalKeystrokes: number;
  correctKeystrokes: number;
  wrongKeystrokes: number;
  fullMistakes: number;
  halfMistakes: number;
  createdAt: Date;
}

const TypingResultSchema = new Schema<ITypingResult>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    examCategory: { type: String, required: true, trim: true },
    passageTitle: { type: String, required: true, trim: true },
    language: { type: String, enum: ["en", "hi"], required: true },
    durationSec: { type: Number, required: true, min: 0 },
    grossWpm: { type: Number, required: true, min: 0 },
    netWpm: { type: Number, required: true, min: 0 },
    accuracyPct: { type: Number, required: true, min: 0, max: 100 },
    totalKeystrokes: { type: Number, required: true, min: 0 },
    correctKeystrokes: { type: Number, required: true, min: 0 },
    wrongKeystrokes: { type: Number, required: true, min: 0 },
    fullMistakes: { type: Number, required: true, min: 0 },
    halfMistakes: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

export const TypingResultModel: Model<ITypingResult> =
  mongoose.models.TypingResult ||
  mongoose.model<ITypingResult>("TypingResult", TypingResultSchema);
