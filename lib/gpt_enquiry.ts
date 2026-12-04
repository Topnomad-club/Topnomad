import { APPLY_BUDGETS, APPLY_COUNTRIES, APPLY_GROUP_SIZES, APPLY_PURPOSES, APPLY_STAY_PREFERENCE, APPLY_TRAVELLER_TYPES, EMAIL_RE } from "./content";

/** Shared client/server qualification. Budget codes remain stable across currencies. */
export function enquiryErrors(value: Record<string, unknown>): Record<string, boolean> {
  const errors: Record<string, boolean> = {};
  const string = (key: string) => typeof value[key] === "string" ? (value[key] as string).trim() : "";
  if (!string("name") || string("name").length > 120) errors.name = true;
  if (!EMAIL_RE.test(string("email")) || string("email").length > 254) errors.email = true;
  if (!APPLY_TRAVELLER_TYPES.some((item) => item.value === value.travellerType)) errors.travellerType = true;
  if (!APPLY_GROUP_SIZES.some((item) => item.value === value.groupSize)) errors.groupSize = true;
  if (!APPLY_PURPOSES.some((item) => item.value === value.purpose)) errors.purpose = true;
  if (!APPLY_BUDGETS.some((item) => item.value === value.budget)) errors.budget = true;
  if (value.stayPreference !== undefined && value.stayPreference !== "" && !(APPLY_STAY_PREFERENCE.options as readonly unknown[]).includes(value.stayPreference)) errors.stayPreference = true;
  const countries = value.destinations;
  if (!Array.isArray(countries) || countries.length < 1 || countries.length > 3 || new Set(countries).size !== countries.length || countries.some((country) => !(APPLY_COUNTRIES as readonly unknown[]).includes(country))) errors.destinations = true;
  return errors;
}
