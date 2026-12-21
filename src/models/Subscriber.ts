import mongoose, { Schema, Model } from "mongoose";

export interface ISubscriber {
  _id: mongoose.Types.ObjectId;
  contact: string;
  channel: "email" | "whatsapp";
  active: boolean;
  createdAt: Date;
}

const SubscriberSchema = new Schema<ISubscriber>(
  {
    contact: { type: String, required: true, unique: true, trim: true },
    channel: { type: String, enum: ["email", "whatsapp"], required: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const SubscriberModel: Model<ISubscriber> =
  mongoose.models.Subscriber ||
  mongoose.model<ISubscriber>("Subscriber", SubscriberSchema);
