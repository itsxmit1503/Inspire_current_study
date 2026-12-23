import mongoose, { Schema, Model } from "mongoose";

export interface ITypingPassageDoc {
  _id: mongoose.Types.ObjectId;
  category:
    | "SSC CGL/CHSL"
    | "Railway NTPC"
    | "CAPF / BSF HCM"
    | "CRPF HCM"
    | "SSB HCM"
    | "MP Police / UP Police"
    | "MP ASI (ESB)"
    | "CPCT"
    | "High Court"
    | "State Exams";
  language: "en" | "hi";
  title: string;
  targetWpm: number;
  isFreeDemo: boolean;
  text: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TypingPassageSchema = new Schema<ITypingPassageDoc>(
  {
    category: {
      type: String,
      enum: [
        "SSC CGL/CHSL",
        "Railway NTPC",
        "CAPF / BSF HCM",
        "CRPF HCM",
        "SSB HCM",
        "MP Police / UP Police",
        "MP ASI (ESB)",
        "CPCT",
        "High Court",
        "State Exams",
      ],
      required: true,
    },
    language: { type: String, enum: ["en", "hi"], required: true },
    title: { type: String, required: true, trim: true },
    targetWpm: { type: Number, default: 30, min: 10, max: 120 },
    isFreeDemo: { type: Boolean, default: false },
    text: { type: String, required: true, trim: true },
    active: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const TypingPassageModel: Model<ITypingPassageDoc> =
  mongoose.models.TypingPassage ||
  mongoose.model<ITypingPassageDoc>("TypingPassage", TypingPassageSchema);
