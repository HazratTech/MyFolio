import mongoose, { Schema, model, models } from "mongoose";
import type { OutreachChannel } from "@/models/OutreachConfig";

export interface IOutreachLog {
  _id?: string;
  channel: OutreachChannel;
  action: "send" | "harvest";
  targetId?: string;
  targetName: string;
  toEmail?: string;
  subject?: string;
  status: "sent" | "failed" | "info";
  messageId?: string;
  details?: string;
  createdAt?: Date;
}

const OutreachLogSchema = new Schema<IOutreachLog>(
  {
    channel: {
      type: String,
      required: true,
      enum: ["partners", "leads"],
    },
    action: {
      type: String,
      required: true,
      enum: ["send", "harvest"],
      default: "send",
    },
    targetId: { type: String, default: "" },
    targetName: { type: String, required: true },
    toEmail: { type: String, default: "" },
    subject: { type: String, default: "" },
    status: {
      type: String,
      required: true,
      enum: ["sent", "failed", "info"],
      default: "sent",
    },
    messageId: { type: String, default: "" },
    details: { type: String, default: "" },
  },
  { timestamps: true }
);

OutreachLogSchema.index({ channel: 1, createdAt: -1 });

if (mongoose.models.OutreachLog) {
  delete mongoose.models.OutreachLog;
}

const OutreachLog =
  models.OutreachLog || model<IOutreachLog>("OutreachLog", OutreachLogSchema);

export default OutreachLog;
