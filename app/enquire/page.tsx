import { redirect } from "next/navigation";
/** Legacy enquiry links now enter the same qualification form. */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const interest = [query.tour, query.service, query.topic].find((value) => typeof value === "string");
  redirect(interest ? `/apply?interest=${encodeURIComponent(String(interest).slice(0, 160))}` : "/apply");
}
