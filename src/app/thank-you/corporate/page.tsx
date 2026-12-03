import type { Metadata } from "next";
import ThankYou from "@/components/ThankYou";

export const metadata: Metadata = {
  title: "Thank You | Corporate Training Inquiry | Mildain Trainings",
  description: "Thank you for your corporate training inquiry. Our team will connect with you shortly.",
  robots: { index: false, follow: false },
};

export default function CorporateThankYouPage() {
  return <ThankYou variant="corporate" />;
}