import mongoose, { Schema, Document } from "mongoose";

export interface IBlogFaq {
  question: string;
  answer: string;
}

export interface IBlog extends Document {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  coverImageTitle: string;
  coverImageAlt: string;
  author: mongoose.Types.ObjectId;
  categories: mongoose.Types.ObjectId[];
  subcategories: mongoose.Types.ObjectId[];
  publishedAt: Date;
  views: number;
  readTime: string;
  tags: string[];
  showOnHome: boolean;
  homeOrder: number;
  isFeatured: boolean;
  status: "draft" | "published";
  metaTitle: string;
  metaDescription: string;
  focusKeywords: string;
  ogImage: string;
  ogImageTitle: string;
  ogImageAlt: string;
  customSchema: string;
  faqs: IBlogFaq[];
  createdAt: Date;
  updatedAt: Date;
}

const BlogFaqSchema = new Schema<IBlogFaq>(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const BlogSchema = new Schema<IBlog>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    excerpt: { type: String, default: "" },
    content: { type: String, required: true },
    coverImage: { type: String, default: "" },
    coverImageTitle: { type: String, default: "" },
    coverImageAlt: { type: String, default: "" },
    author: { type: Schema.Types.ObjectId, ref: "Author", required: true },
    categories: [{ type: Schema.Types.ObjectId, ref: "Category" }],
    subcategories: [{ type: Schema.Types.ObjectId, ref: "SubCategory" }],
    publishedAt: { type: Date, default: Date.now },
    views: { type: Number, default: 0, min: 0 },
    readTime: { type: String, default: "5 min read" },
    tags: [{ type: String, trim: true }],
    showOnHome: { type: Boolean, default: false },
    homeOrder: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    status: { type: String, enum: ["draft", "published"], default: "published" },
    metaTitle: { type: String, default: "" },
    metaDescription: { type: String, default: "" },
    focusKeywords: { type: String, default: "" },
    ogImage: { type: String, default: "" },
    ogImageTitle: { type: String, default: "" },
    ogImageAlt: { type: String, default: "" },
    customSchema: { type: String, default: "" },
    faqs: { type: [BlogFaqSchema], default: [] },
  },
  { timestamps: true }
);

BlogSchema.index({ status: 1, publishedAt: -1 });
BlogSchema.index({ showOnHome: 1, homeOrder: 1 });
BlogSchema.index({ categories: 1 });
BlogSchema.index({ subcategories: 1 });
BlogSchema.index({ author: 1 });

export default mongoose.models.Blog ||
  mongoose.model<IBlog>("Blog", BlogSchema);