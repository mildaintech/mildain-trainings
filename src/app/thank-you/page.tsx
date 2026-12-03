import type { Metadata } from "next";
import ThankYou from "@/components/ThankYou";

export const metadata: Metadata = {
  title: "Thank You for Your Inquiry | Mildain Trainings",
  description: "Thank you for contacting Mildain Trainings. Our academic advisor will reach out to you shortly.",
  robots: { index: false, follow: false },
};

export default function ThankYouPage() {
  return <ThankYou variant="inquiry" />;
}