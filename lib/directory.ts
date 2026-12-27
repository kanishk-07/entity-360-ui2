export type PersonSummary = {
  id: string;
  name: string;
  city: string;
  state: string;
  tone: "mint" | "lilac" | "sky" | "peach";
  photoUrl?: string;
};

// The mock search index is intentionally limited to the profile preview fields.
export const directory: PersonSummary[] = [
  { id: "P-10482", name: "Aarav Mehta", city: "Mumbai", state: "Maharashtra", tone: "mint" },
  { id: "P-10539", name: "Priya Sharma", city: "New Delhi", state: "Delhi", tone: "lilac" },
  { id: "P-10976", name: "Rohan Verma", city: "Bengaluru", state: "Karnataka", tone: "sky" },
  { id: "P-11324", name: "Neha Iyer", city: "Chennai", state: "Tamil Nadu", tone: "peach" },
  { id: "P-12110", name: "Kabir Mehta", city: "Pune", state: "Maharashtra", tone: "sky" },
  { id: "P-12781", name: "Aarav Rao", city: "Hyderabad", state: "Telangana", tone: "peach" },
  { id: "P-13560", name: "Anika Desai", city: "Ahmedabad", state: "Gujarat", tone: "mint" },
  { id: "P-14286", name: "Dev Sharma", city: "Jaipur", state: "Rajasthan", tone: "lilac" },
];

export function findPerson(id: string) {
  return directory.find((person) => person.id === id);
}

export function searchPeople(query: string) {
  const term = query.trim().toLowerCase().replace(/\s+/g, " ");
  return directory.filter(({ name }) => name.toLowerCase().includes(term));
}

export function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");
}
