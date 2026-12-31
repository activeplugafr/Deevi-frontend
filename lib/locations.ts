/**
 * Nigeria location helpers shared by the job location step and the customer's
 * saved-location form. LGAs are loaded from the public OpenAdminData API, which
 * is the same source used when posting a job.
 */

export type Lga = {
  id: string;
  name_en: string;
  slug: string;
  parent_id: string;
};

export const STATE_OPTIONS = [
  { name: "Lagos", id: "NG025", slug: "lagos-ng025" },
  { name: "Ogun", id: "NG028", slug: "ogun-ng028" },
] as const;

const LOCATION_API = "https://api.openadmindata.org/api/v1";

export async function fetchLgas(stateName: string, signal?: AbortSignal): Promise<Lga[]> {
  const selectedState = STATE_OPTIONS.find((item) => item.name === stateName);
  if (!selectedState) return [];

  const response = await fetch(`${LOCATION_API}/ng/state/${selectedState.slug}.json`, {
    signal,
  });

  if (!response.ok) {
    throw new Error("Could not load LGAs.");
  }

  const data = await response.json();
  return data.children?.entities ?? [];
}
