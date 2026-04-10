import type { Metadata } from "next";
import InfoPage from "@/components/public/InfoPage";

export const metadata: Metadata = {
  title: "Black 42 | Info",
  description: "Contact, privacy policy, terms of use, and cookie policy for Black 42.",
};

export default function InfoRoute() {
  return <InfoPage />;
}
