import mongoose, { Schema, Document } from "mongoose";

export interface IAuthor extends Document {
  name: string;
  slug: string;
  image: string;
  imageTitle: string;
  imageAlt: string;
  designation: string;
  description: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AuthorSchema = new Schema<IAuthor>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    image: { type: String, default: "" },
    imageTitle: { type: String, default: "" },
    imageAlt: { type: String, default: "" },
    designation: { type: String, default: "", trim: true },
    description: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.Author ||
  mongoose.model<IAuthor>("Author", AuthorSchema);