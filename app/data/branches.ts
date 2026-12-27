export type BranchState =
  | "Uttar Pradesh"
  | "Delhi"
  | "Haryana"
  | "Uttarakhand";

export interface Branch {
  id: string;
  name: string;
  state: BranchState;
  isHQ?: boolean;
}

export const BRANCH_STATES: readonly ("All" | BranchState)[] = [
  "All",
  "Uttar Pradesh",
  "Delhi",
  "Haryana",
  "Uttarakhand",
] as const;

const UTTAR_PRADESH_BRANCHES: string[] = [
  // Column 1
  "Baghpat",
  "Wave City",
  "Dasna Gzb",
  "Dankaur",
  "Dadri",
  "Ganga Nagar Meerut",
  "Hapur-2",
  "Rohta Road Meerut",
  "Sector 62, Noida",
  "Vasundhara",
  "Modinagar",
  "Muradnagar",
  "Mawana",
  "Muzaffarnagar",
  "Baraut",
  "Garh Mukteshwar",
  "Gyan Khand",
  "Pilukhwa",
  "Khichara",
  "Garh Road Meerut",
  // Column 2
  "Surajpur",
  "Sadopur Jhall",
  "Shikohabad",
  "Hapur",
  "Niti Khand-2",
  "Chhapraula",
  "Jhansath, Muzaffarnagar",
  "Dhaulana",
  "Simbhaoli",
  "Ankur Vihar",
  "Gulaothi",
  "Muradnagar-2",
  "Kithore",
  "Rajendra Nagar",
  "Chipiyana",
  "Aminagar Sarai",
  "Jani",
  "Bilaspur",
  "Kila",
  "Nandgram",
  // Column 3
  "Hasanpur",
  "Vaishali",
  "Salarpur",
  "Pratap Vihar",
  "Kuleshra Gr. Noida",
  "Kasna",
  "Siddharth Vihar",
  "Shalimar Garden",
  "Shastri Nagar Gzb",
  "Ramraj",
  "Shastri Nagar Meerut",
  "Bulandshahr",
  "Chandpur, Bijnour",
  "Siyana",
  "Loni",
  "Purkaji Muzaffarnagar",
  "Kakor",
  "Shamli",
  "Incholi",
  "Khurja",
];

const DELHI_BRANCHES: string[] = [
  "Vishwas Nagar",
  "Mithapur",
  "Najafgarh",
  "Mayur Vihar-3",
  "Krishna Nagar",
];

const HARYANA_BRANCHES: string[] = [
  "Dhauj Faridabad",
  "NIT-1, Faridabad",
  "Green Field Faridabad",
  "Ballabgarh Faridabad",
];

const UTTARAKHAND_BRANCHES: string[] = [
  "Dehradun",
  "Roorkee",
];

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function buildBranches(names: string[], state: BranchState): Branch[] {
  const prefix = slugify(state);
  return names.map((name) => ({
    id: `${prefix}-${slugify(name)}`,
    name,
    state,
    isHQ: state === "Uttar Pradesh" && name === "Chhapraula",
  }));
}

export const branches: Branch[] = [
  ...buildBranches(UTTAR_PRADESH_BRANCHES, "Uttar Pradesh"),
  ...buildBranches(DELHI_BRANCHES, "Delhi"),
  ...buildBranches(HARYANA_BRANCHES, "Haryana"),
  ...buildBranches(UTTARAKHAND_BRANCHES, "Uttarakhand"),
];

export const TOTAL_BRANCHES = branches.length;
export const TOTAL_STATES = 4;

export function getBranchMapQuery(branch: Branch): string {
  return `Peppers Pizza, ${branch.name}, ${branch.state}, India`;
}

export function getBranchDirectionsUrl(branch: Branch): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    getBranchMapQuery(branch)
  )}`;
}
