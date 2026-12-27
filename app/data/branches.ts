export type BranchState =
  | "Uttar Pradesh"
  | "Delhi"
  | "Haryana"
  | "Uttarakhand";

export interface Branch {
  id: string;
  name: string;
  state: BranchState;
  lat: number;
  lng: number;
  isHQ?: boolean;
}

export const BRANCH_STATES: readonly ("All" | BranchState)[] = [
  "All",
  "Uttar Pradesh",
  "Delhi",
  "Haryana",
  "Uttarakhand",
] as const;

type BranchCoords = [lat: number, lng: number];

const STATE_FALLBACK_COORDS: Record<BranchState, BranchCoords> = {
  "Uttar Pradesh": [28.6692, 77.4538],
  Delhi: [28.6139, 77.209],
  Haryana: [28.4089, 77.3178],
  Uttarakhand: [30.1158, 78.0322],
};

// Approximate coordinates for each outlet's city/locality (for distance sorting)
const BRANCH_COORDS: Record<string, BranchCoords> = {
  // Uttar Pradesh
  "Baghpat": [28.9434, 77.2187],
  "Wave City": [28.6531, 77.5038],
  "Dasna Gzb": [28.6788, 77.531],
  "Dankaur": [28.3489, 77.5542],
  "Dadri": [28.5504, 77.5535],
  "Ganga Nagar Meerut": [29.0005, 77.7521],
  "Hapur-2": [28.729, 77.782],
  "Rohta Road Meerut": [28.9834, 77.6749],
  "Sector 62, Noida": [28.6279, 77.3649],
  "Vasundhara": [28.6606, 77.3728],
  "Modinagar": [28.8318, 77.5812],
  "Muradnagar": [28.7811, 77.5008],
  "Mawana": [29.1038, 77.9168],
  "Muzaffarnagar": [29.4727, 77.7085],
  "Baraut": [29.0972, 77.2608],
  "Garh Mukteshwar": [28.7873, 78.0968],
  "Gyan Khand": [28.6426, 77.3601],
  "Pilukhwa": [28.7124, 77.6548],
  "Khichara": [28.6634, 77.6194],
  "Garh Road Meerut": [28.9585, 77.7375],
  "Surajpur": [28.5138, 77.4847],
  "Sadopur Jhall": [28.5675, 77.502],
  "Shikohabad": [27.1082, 78.5877],
  "Hapur": [28.7306, 77.7759],
  "Niti Khand-2": [28.6428, 77.3596],
  "Chhapraula": [28.6273, 77.4525],
  "Jhansath, Muzaffarnagar": [29.327, 77.8442],
  "Dhaulana": [28.6345, 77.6247],
  "Simbhaoli": [28.7791, 77.9912],
  "Ankur Vihar": [28.7294, 77.2587],
  "Gulaothi": [28.5876, 77.785],
  "Muradnagar-2": [28.785, 77.506],
  "Kithore": [28.8675, 77.9693],
  "Rajendra Nagar": [28.6789, 77.3563],
  "Chipiyana": [28.6331, 77.4563],
  "Aminagar Sarai": [29.0191, 77.3547],
  "Jani": [28.972, 77.5906],
  "Bilaspur": [28.396, 77.619],
  "Kila": [28.9438, 77.8805],
  "Nandgram": [28.6869, 77.4198],
  "Hasanpur": [28.7239, 78.2825],
  "Vaishali": [28.6487, 77.3396],
  "Salarpur": [28.5453, 77.3679],
  "Pratap Vihar": [28.6512, 77.4143],
  "Kuleshra Gr. Noida": [28.5326, 77.4366],
  "Kasna": [28.4426, 77.5476],
  "Siddharth Vihar": [28.6458, 77.4109],
  "Shalimar Garden": [28.6826, 77.3358],
  "Shastri Nagar Gzb": [28.6689, 77.4694],
  "Ramraj": [29.2768, 77.9718],
  "Shastri Nagar Meerut": [28.9612, 77.7285],
  "Bulandshahr": [28.407, 77.8498],
  "Chandpur, Bijnour": [29.1378, 78.2698],
  "Siyana": [28.6285, 78.0637],
  "Loni": [28.7515, 77.2885],
  "Purkaji Muzaffarnagar": [29.6502, 77.8781],
  "Kakor": [28.3292, 77.6001],
  "Shamli": [29.4492, 77.3119],
  "Incholi": [29.0641, 77.8104],
  "Khurja": [28.2518, 77.8551],
  // Delhi
  "Vishwas Nagar": [28.6601, 77.289],
  "Mithapur": [28.498, 77.3095],
  "Najafgarh": [28.609, 76.9798],
  "Mayur Vihar-3": [28.6134, 77.3338],
  "Krishna Nagar": [28.6579, 77.2797],
  // Haryana
  "Dhauj Faridabad": [28.3168, 77.2111],
  "NIT-1, Faridabad": [28.3849, 77.3037],
  "Green Field Faridabad": [28.4631, 77.291],
  "Ballabgarh Faridabad": [28.3372, 77.3204],
  // Uttarakhand
  "Dehradun": [30.3165, 78.0322],
  "Roorkee": [29.8543, 77.888],
};

const UTTAR_PRADESH_BRANCHES: string[] = [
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

const UTTARAKHAND_BRANCHES: string[] = ["Dehradun", "Roorkee"];

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function buildBranches(names: string[], state: BranchState): Branch[] {
  const prefix = slugify(state);
  const fallback = STATE_FALLBACK_COORDS[state];
  return names.map((name) => {
    const [lat, lng] = BRANCH_COORDS[name] ?? fallback;
    return {
      id: `${prefix}-${slugify(name)}`,
      name,
      state,
      lat,
      lng,
      isHQ: state === "Uttar Pradesh" && name === "Chhapraula",
    };
  });
}

export const branches: Branch[] = [
  ...buildBranches(UTTAR_PRADESH_BRANCHES, "Uttar Pradesh"),
  ...buildBranches(DELHI_BRANCHES, "Delhi"),
  ...buildBranches(HARYANA_BRANCHES, "Haryana"),
  ...buildBranches(UTTARAKHAND_BRANCHES, "Uttarakhand"),
];

export const TOTAL_BRANCHES = branches.length;
export const TOTAL_STATES = 4;

export const ALL_BRANCHES_MAP_QUERY = "Peppers Pizza, Delhi NCR, Uttar Pradesh, India";

export function getBranchMapQuery(branch: Branch): string {
  return `Peppers Pizza, ${branch.name}, ${branch.state}, India`;
}

export function getBranchDirectionsUrl(branch: Branch): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    getBranchMapQuery(branch)
  )}`;
}

/** Haversine distance in kilometers between two lat/lng points */
export function getDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  if (km < 10) return `${km.toFixed(1)} km`;
  return `${Math.round(km)} km`;
}
