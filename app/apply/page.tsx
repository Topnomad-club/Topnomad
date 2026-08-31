import type { Metadata } from "next";
import { ApplyPage } from "@/components/apply/ApplyPage";

export const metadata: Metadata = {
  title: "Request an Invitation — Top Nomads Club",
  description:
    "A three-minute profile so we can prepare for your consultation and match you with the right team.",
};

export default function Page() {
  return <ApplyPage />;
}
