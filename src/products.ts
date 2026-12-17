export type Product = {
  id: string;
  name: string;
  category: "Running" | "Lifestyle";
  description: string;
  price: number;
  mrp: number;
  colors: string[];
  sizes: number[];
  badge?: string;
  image: string;
  tone: string;
  rating: number;
};

const styles = [
  [
    "Velocity Runner",
    "Running",
    5499,
    7499,
    "photo-1542291026-7eec264c27ff",
    "#dfd8ca",
  ],
  [
    "Urban Low",
    "Lifestyle",
    4299,
    5999,
    "photo-1525966222134-fcfa99b8ae77",
    "#e6ded0",
  ],
  [
    "Cloud Runner",
    "Running",
    5999,
    7999,
    "photo-1552346154-21d32810aba3",
    "#dadbd5",
  ],
  [
    "Street Classic",
    "Lifestyle",
    3899,
    5499,
    "photo-1495555961986-6d4c1ecb7be3",
    "#e6ded0",
  ],
  [
    "Motion Pro",
    "Running",
    6499,
    8999,
    "photo-1514989940723-e8e51635b782",
    "#d6d1c6",
  ],
  [
    "Retro Court",
    "Lifestyle",
    4499,
    6499,
    "photo-1549298916-b41d501d3772",
    "#dcd7d0",
  ],
  [
    "Aero Knit",
    "Running",
    5299,
    7299,
    "photo-1525966222134-fcfa99b8ae77",
    "#dfd8ca",
  ],
  [
    "Everyday Flex",
    "Lifestyle",
    3599,
    4999,
    "photo-1551107696-a4b0c5a0d9a2",
    "#e6ded0",
  ],
  [
    "Track One",
    "Running",
    4799,
    6499,
    "photo-1608231387042-66d1773070a5",
    "#dadbd5",
  ],
  [
    "Mono Classic",
    "Lifestyle",
    3999,
    5499,
    "photo-1514989940723-e8e51635b782",
    "#d6d1c6",
  ],
  [
    "Sprint X",
    "Running",
    6999,
    9499,
    "photo-1539185441755-769473a23570",
    "#dcd7d0",
  ],
  [
    "Studio Runner",
    "Lifestyle",
    5699,
    7999,
    "photo-1515955656352-a1fa3ffcd111",
    "#dfd8ca",
  ],
  [
    "Terrain 02",
    "Running",
    6199,
    8499,
    "photo-1552674605-db6ffd4facb5",
    "#d6d1c6",
  ],
  [
    "Canvas One",
    "Lifestyle",
    3299,
    4499,
    "photo-1531310197839-ccf54634509e",
    "#e6ded0",
  ],
  [
    "Pace Form",
    "Running",
    5799,
    7799,
    "photo-1556906781-9a412961c28c",
    "#dadbd5",
  ],
  [
    "Court Low",
    "Lifestyle",
    4899,
    6699,
    "photo-1597045566677-8cf032ed6634",
    "#dfd8ca",
  ],
  [
    "Cloudline 03",
    "Running",
    7299,
    9999,
    "photo-1600185365483-26d7a4cc7519",
    "#dcd7d0",
  ],
  [
    "Daybreak",
    "Lifestyle",
    4199,
    5799,
    "photo-1600185365926-3a2ce3cdb9eb",
    "#d6d1c6",
  ],
  [
    "Distance Knit",
    "Running",
    6699,
    8999,
    "photo-1600185365778-7875a359b924",
    "#dadbd5",
  ],
  [
    "Sunday Classic",
    "Lifestyle",
    4599,
    6299,
    "photo-1552674605-db6ffd4facb5",
    "#e6ded0",
  ],
  [
    "Tempo 05",
    "Running",
    5399,
    7299,
    "photo-1531310197839-ccf54634509e",
    "#dcd7d0",
  ],
  [
    "Forma Mule",
    "Lifestyle",
    3799,
    5199,
    "photo-1556906781-9a412961c28c",
    "#dfd8ca",
  ],
  [
    "Northbound",
    "Running",
    7599,
    10499,
    "photo-1597045566677-8cf032ed6634",
    "#d6d1c6",
  ],
  [
    "Studio Court",
    "Lifestyle",
    5299,
    7199,
    "photo-1600185365483-26d7a4cc7519",
    "#e6ded0",
  ],
] as const;

const colorways = [
  ["Chalk", "Rust", "Olive"],
  ["Ink", "Stone", "Sand"],
  ["Cloud", "Moss", "Slate"],
  ["Bone", "Clay", "Black"],
];

export const products: Product[] = styles.map((style, index) => ({
  id: `frm-${String(index + 1).padStart(2, "0")}`,
  name: style[0],
  category: style[1] as Product["category"],
  description:
    style[1] === "Running"
      ? "Lightweight cushioning and a considered, breathable upper. Made to find your rhythm, wherever the route takes you."
      : "A clean everyday silhouette with considered materials and all-day comfort. Nothing extra. Everything in its right place.",
  price: style[2],
  mrp: style[3],
  colors: colorways[index % colorways.length],
  sizes: [6, 7, 8, 9, 10, 11],
  badge:
    index === 0
      ? "BESTSELLER"
      : index === 1 || index === 12
        ? "NEW SEASON"
        : undefined,
  image: `https://images.unsplash.com/${style[4]}?auto=format&fit=crop&w=950&q=85`,
  tone: style[5],
  rating: [4.8, 4.6, 4.7, 4.5, 4.9, 4.6][index % 6],
}));

export const coupons = [
  {
    code: "MOVE10",
    title: "A little more movement",
    detail: "10% off orders above INR 3,000",
    min: 3000,
    type: "percent",
    value: 10,
  },
  {
    code: "FIRST15",
    title: "Your first FORME pair",
    detail: "15% off, up to INR 900",
    min: 4500,
    type: "capped",
    value: 15,
  },
  {
    code: "PAIR500",
    title: "A good pair, a better price",
    detail: "INR 500 off orders above INR 5,000",
    min: 5000,
    type: "flat",
    value: 500,
  },
  {
    code: "RUNCLUB",
    title: "For the miles ahead",
    detail: "INR 750 off orders above INR 6,000",
    min: 6000,
    type: "flat",
    value: 750,
  },
  {
    code: "FORME20",
    title: "The movement edit",
    detail: "20% off, up to INR 1,200",
    min: 7000,
    type: "capped",
    value: 20,
  },
];
