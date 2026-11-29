import mongoose, { Schema, model, models } from "mongoose";

export type OutreachChannel = "partners" | "leads";

export interface IOutreachConfig {
  _id?: string;
  channel: OutreachChannel;
  enabled: boolean;
  dailyLimit: number;
  minDelaySeconds: number;
  maxDelaySeconds: number;
  weekdaysOnly: boolean;
  sendWindowStartUtc: number;
  sendWindowEndUtc: number;
  skipGenericPartnerInboxes: boolean;
  autoHarvestEnabled: boolean;
  sentTodayCount: number;
  sentTodayDate: string;
  nextSendAfter?: Date | null;
  lastSentAt?: Date | null;
  lastHarvestAt?: Date | null;
  isLockedUntil?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const OutreachConfigSchema = new Schema<IOutreachConfig>(
  {
    channel: {
      type: String,
      required: true,
      unique: true,
      enum: ["partners", "leads"],
    },
    enabled: { type: Boolean, default: false },
    dailyLimit: { type: Number, default: 15 },
    minDelaySeconds: { type: Number, default: 60 },
    maxDelaySeconds: { type: Number, default: 180 },
    weekdaysOnly: { type: Boolean, default: false },
    sendWindowStartUtc: { type: Number, default: 0 },
    sendWindowEndUtc: { type: Number, default: 24 },
    skipGenericPartnerInboxes: { type: Boolean, default: false },
    autoHarvestEnabled: { type: Boolean, default: true },
    sentTodayCount: { type: Number, default: 0 },
    sentTodayDate: { type: String, default: "" },
    nextSendAfter: { type: Date, default: null },
    lastSentAt: { type: Date, default: null },
    lastHarvestAt: { type: Date, default: null },
    isLockedUntil: { type: Date, default: null },
  },
  { timestamps: true }
);

if (mongoose.models.OutreachConfig) {
  delete mongoose.models.OutreachConfig;
}

const OutreachConfig =
  models.OutreachConfig ||
  model<IOutreachConfig>("OutreachConfig", OutreachConfigSchema);

export default OutreachConfig;
