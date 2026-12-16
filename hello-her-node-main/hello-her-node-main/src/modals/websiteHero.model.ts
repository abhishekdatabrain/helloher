import { Schema, model, Document } from "mongoose";

export interface IWebsiteHero extends Document {
  title: string;
  tagline?: string;
  description: string;
  primaryButtonText?: string;
  primaryButtonUrl?: string;
  secondaryButtonText?: string;
  secondaryButtonUrl?: string;
  image?: string;
  isActive: "active" | "inactive";
  createdAt: Date;
  updatedAt: Date;
}

const websiteHeroSchema = new Schema<IWebsiteHero>(
  {
    title: { type: String, required: true, trim: true },
    tagline: { type: String, default: "", trim: true },
    description: { type: String, required: true, trim: true },
    primaryButtonText: { type: String, default: "Start Talking", trim: true },
    primaryButtonUrl: { type: String, default: "contact.html", trim: true },
    secondaryButtonText: {
      type: String,
      default: "Join as a Listener",
      trim: true,
    },
    secondaryButtonUrl: {
      type: String,
      default: "join_a_listener.html",
      trim: true,
    },
    image: { type: String, default: "" },
    isActive: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  { timestamps: true }
);

const WebsiteHeroModel = model<IWebsiteHero>("WebsiteHero", websiteHeroSchema);
export default WebsiteHeroModel;
