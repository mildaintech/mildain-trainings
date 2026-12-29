import mongoose from "mongoose";

const InquirySchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  country: { type: String, default: "" },
  company: { type: String, default: "" },
  participants: { type: String, default: "" },
  batch: { type: String, default: "" },
  course: { type: String, default: "" },
  inquiryType: { type: String, default: "Course Inquiry" },
  source: { type: String, default: "Website" },
  pageUrl: { type: String, default: "" },
  landingUrl: { type: String, default: "" },
  referrer: { type: String, default: "" },
  ip: { type: String, default: "" },
  location: { type: String, default: "" },
  message: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Inquiry || mongoose.model("Inquiry", InquirySchema);
