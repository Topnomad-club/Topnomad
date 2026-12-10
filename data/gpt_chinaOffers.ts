export const CHINA_OFFERS = [
  { title: "Canton Fair", summary: "Connect with global suppliers and source new opportunities.", price: 520000 },
  { title: "First-Time Traveller to China (TE)", summary: "End-to-end support for your first visit. Hassle-free and guided.", price: 3900000 },
  { title: "Regular Visitor", summary: "A faster, smoother process for repeat trips to China.", price: 780000 },
  { title: "Group of 5 Tourists", summary: "Discover China together. Curated support for friends and family.", price: 2600000 },
  { title: "Scholarship (Undergraduate / Postgraduate)", summary: "Expert support for your study application and enrolment.", price: 4420000 },
] as const;

export function chinaEnquiryHref(interest: string) {
  return `/plan?${new URLSearchParams({ type: "trip", dest: "China", interest: `China: ${interest}` })}`;
}
