import type { Metadata } from "next";
import ThankYou, { type Detail } from "@/components/ThankYou";

export const metadata: Metadata = {
  title: "Payment Successful | Mildain Trainings",
  description: "Your payment was successful and your enrollment is confirmed.",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function PaymentThankYouPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const txn = one(sp.txn);

  const details = [
    one(sp.course) && { label: "Course", value: one(sp.course)! },
    one(sp.amount) && { label: "Amount paid", value: `₹${one(sp.amount)}` },
    txn && { label: "Transaction ID", value: txn },
    { label: "Date", value: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) },
  ].filter(Boolean) as Detail[];

  return (
    <ThankYou
      variant="payment"
      details={details}
      whatsappText={`Hi, I have completed my payment on Mildain Trainings.${txn ? ` Transaction ID: ${txn}.` : ""} Please confirm my enrollment.`}
    />
  );
}
