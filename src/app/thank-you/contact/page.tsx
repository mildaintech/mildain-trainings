import type { Metadata } from "next";
import ThankYou from "@/components/ThankYou";

export const metadata: Metadata = {
  title: "Thank You for Contacting Us | Mildain Trainings",
  description: "We have received your message and will get back to you shortly.",
  robots: { index: false, follow: false },
};

export default function ContactThankYouPage() {
  return <ThankYou variant="contact" />;
}