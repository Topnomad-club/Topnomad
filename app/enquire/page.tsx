import type { Metadata } from "next";
import { Suspense } from "react";
import { EnquiryPage } from "@/components/enquiry/EnquiryPage";

export const metadata: Metadata = {
  title: "Enquire: Top Nomads",
  description: "Tell us what you're planning and we'll come back with something real.",
  alternates: { canonical: "/enquire" },
};

/* `useSearchParams()` inside EnquiryPage requires a Suspense boundary so
   Next doesn't de-opt the whole route to client-only rendering. */
export default function Page() {
  return (
    <>
    {/* The enquiry sheet renders on the client; this gives the page its one H1 for search (COO audit W-24). */}
    <h1 className="sr-only">Enquire with Top Nomads</h1>
    <Suspense fallback={null}>
      <EnquiryPage />
    </Suspense>
    </>
  );
}
