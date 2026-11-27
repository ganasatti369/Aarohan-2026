export type PesticideProduct = {
  id: string;
  name: string;
  brandLine: string;
  type: "Bio/Organic" | "Chemical";
  crops: string[];
  targetDisease: string;
  activeIngredient: string;
  dosage: string;
  mixingInstructions: string;
  safetyPrecautions: string;
  waitingPeriod: string;
  packSize: string;
  priceInr: number;
  accentColor: string;
  bottleShape: "bottle" | "pouch";
  keywords: string[];
};

export const pesticideCatalog: PesticideProduct[] = [
  {
    id: "tricyclazole-75",
    name: "Beam Blast Shield (Tricyclazole 75% WP)",
    brandLine: "Systemic Fungicide",
    type: "Chemical",
    crops: ["Rice"],
    targetDisease: "Rice Leaf Blast & Neck Blast",
    activeIngredient: "Tricyclazole 75% WP",
    dosage: "0.6 g per 1 Liter of water (120 g per acre)",
    mixingInstructions:
      "Make a smooth paste in a bucket with 1 liter water, then stir thoroughly into 200 liters of clean water for 1 acre foliar spray.",
    safetyPrecautions:
      "Wear gloves, mask, and full-sleeve clothes. Spray during calm morning or evening hours. Keep away from ponds and fish.",
    waitingPeriod: "21 days before harvest",
    packSize: "120 g",
    priceInr: 320,
    accentColor: "#1d6b43",
    bottleShape: "pouch",
    keywords: ["rice", "paddy", "blast", "leaf spot", "brown", "వరి", "धान", "బ్లాస్ట్"],
  },
  {
    id: "azadirachtin-neem",
    name: "Neem Kavach 1500 PPM (Azadirachtin)",
    brandLine: "Botanical Bio-Pesticide",
    type: "Bio/Organic",
    crops: ["Rice", "Tomato", "Cotton", "Groundnut"],
    targetDisease: "Aphids, Whitefly, Thrips & Leaf Folder",
    activeIngredient: "Azadirachtin 0.15% EC (1500 PPM Neem Oil)",
    dosage: "3 ml per 1 Liter of water (600 ml per acre)",
    mixingInstructions:
      "Mix 3 ml per liter of water well until milky emulsion forms. Spray on both upper and lower leaf surfaces.",
    safetyPrecautions:
      "Safe for beneficial pollinators when sprayed in late evening. Avoid spraying under harsh midday sun.",
    waitingPeriod: "1 day (Safe organic spray)",
    packSize: "500 ml",
    priceInr: 240,
    accentColor: "#2f7d32",
    bottleShape: "bottle",
    keywords: [
      "neem",
      "organic",
      "bio",
      "aphid",
      "whitefly",
      "thrips",
      "rice",
      "tomato",
      "cotton",
      "సేంద్రీయ",
      "जैविक",
    ],
  },
  {
    id: "mancozeb-75",
    name: "Dhanuka M-45 (Mancozeb 75% WP)",
    brandLine: "Broad-Spectrum Contact Fungicide",
    type: "Chemical",
    crops: ["Tomato", "Groundnut", "Maize"],
    targetDisease: "Tomato Early & Late Blight, Groundnut Tikka Leaf Spot",
    activeIngredient: "Mancozeb 75% WP",
    dosage: "2.5 g per 1 Liter of water (500 g per acre)",
    mixingInstructions:
      "Pre-mix 2.5 g per liter in a small container and pour into sprayer tank while agitating continuously.",
    safetyPrecautions:
      "Use protective gloves and face mask. Do not eat, drink, or smoke while spraying. Wash hands thoroughly after work.",
    waitingPeriod: "7–10 days before harvest",
    packSize: "500 g",
    priceInr: 285,
    accentColor: "#b45309",
    bottleShape: "pouch",
    keywords: [
      "tomato",
      "blight",
      "groundnut",
      "tikka",
      "spot",
      "fungus",
      "టమాటా",
      "వేరుశనగ",
      "टमाटर",
      "मूंगफली",
    ],
  },
  {
    id: "trichoderma-viride",
    name: "Bio-Shield Trichoderma Viride",
    brandLine: "Beneficial Fungal Antagonist",
    type: "Bio/Organic",
    crops: ["Tomato", "Groundnut", "Rice", "Cotton"],
    targetDisease: "Root Rot, Wilt & Collar Rot Prevention",
    activeIngredient: "Trichoderma viride 1.5% WP (2 x 10⁶ CFU/g)",
    dosage: "5 g per 1 Liter of water for drenching (1 kg per acre with FYM)",
    mixingInstructions:
      "For soil drenching, dissolve 5 g per liter near plant root zone. Or mix 1 kg with 50 kg moist compost and apply in soil.",
    safetyPrecautions:
      "Do not mix with chemical fungicides at the same time. Store in a cool, shaded place away from direct sunlight.",
    waitingPeriod: "0 days (Zero chemical residue)",
    packSize: "1 kg",
    priceInr: 190,
    accentColor: "#15803d",
    bottleShape: "pouch",
    keywords: ["wilt", "root", "rot", "organic", "bio", "soil", "tomato", "groundnut", "వేరు", "जड़"],
  },
  {
    id: "imidacloprid-17",
    name: "Confidor Gold (Imidacloprid 17.8% SL)",
    brandLine: "Systemic Sucking Pest Control",
    type: "Chemical",
    crops: ["Cotton", "Tomato", "Rice"],
    targetDisease: "Cotton Jassids, Whitefly, Aphids & Rice BPH",
    activeIngredient: "Imidacloprid 17.8% SL",
    dosage: "0.5 ml per 1 Liter of water (100 ml per acre)",
    mixingInstructions:
      "Measure 0.5 ml per liter carefully using the cap measure. Mix into 200 liters of water per acre for even mist spray.",
    safetyPrecautions:
      "Highly toxic to honeybees — never spray during active flowering midday hours. Wear gloves and eye protection.",
    waitingPeriod: "15–20 days before harvest",
    packSize: "250 ml",
    priceInr: 360,
    accentColor: "#0f766e",
    bottleShape: "bottle",
    keywords: ["cotton", "whitefly", "jassids", "aphids", "sucking", "bph", "పత్తి", "कपास"],
  },
  {
    id: "emamectin-benzoate",
    name: "Proclaim Star (Emamectin Benzoate 5% SG)",
    brandLine: "Targeted Larvicide",
    type: "Chemical",
    crops: ["Maize", "Cotton", "Tomato"],
    targetDisease: "Maize Fall Armyworm, Cotton Bollworm & Fruit Borer",
    activeIngredient: "Emamectin Benzoate 5% SG",
    dosage: "0.4 g per 1 Liter of water (80 g per acre)",
    mixingInstructions:
      "Dissolve soluble granules completely in water. For Maize Fall Armyworm, direct nozzle into the central leaf whorl.",
    safetyPrecautions:
      "Wear mask and gloves while measuring granules. Keep out of reach of children and livestock.",
    waitingPeriod: "14 days before harvest",
    packSize: "100 g",
    priceInr: 410,
    accentColor: "#4338ca",
    bottleShape: "pouch",
    keywords: [
      "maize",
      "corn",
      "armyworm",
      "bollworm",
      "borer",
      "caterpillar",
      "cotton",
      "మొక్కజొన్న",
      "मक्का",
    ],
  },
  {
    id: "beauveria-bassiana",
    name: "GreenGuard Beauveria Bassiana",
    brandLine: "Organic Entomopathogenic Bio-Control",
    type: "Bio/Organic",
    crops: ["Maize", "Cotton", "Tomato"],
    targetDisease: "Fall Armyworm, Caterpillars & Whitefly",
    activeIngredient: "Beauveria bassiana 1.15% WP (1 x 10⁸ CFU/g)",
    dosage: "5 g per 1 Liter of water (1 kg per acre)",
    mixingInstructions:
      "Mix 5 g per liter of clean non-chlorinated water and spray during cool evening hours when humidity supports spore action.",
    safetyPrecautions:
      "Safe for humans, cattle, and beneficial predators. Do not combine with chemical fungicides.",
    waitingPeriod: "0 days (Safe organic bio-agent)",
    packSize: "1 kg",
    priceInr: 220,
    accentColor: "#166534",
    bottleShape: "pouch",
    keywords: ["bio", "organic", "maize", "armyworm", "caterpillar", "cotton", "worm"],
  },
  {
    id: "propiconazole-25",
    name: "Tilt Shield (Propiconazole 25% EC)",
    brandLine: "Systemic Triazole Fungicide",
    type: "Chemical",
    crops: ["Rice", "Groundnut", "Maize"],
    targetDisease: "Rice Sheath Blight, False Smut & Groundnut Rust",
    activeIngredient: "Propiconazole 25% EC",
    dosage: "1 ml per 1 Liter of water (200 ml per acre)",
    mixingInstructions:
      "Add 1 ml per liter of water and stir well. Spray at early boot/sheath symptom stage targeting lower stems and leaves.",
    safetyPrecautions:
      "Wear protective gloves and goggles. Do not overdose as triazoles can cause temporary leaf darkening.",
    waitingPeriod: "21–28 days before harvest",
    packSize: "250 ml",
    priceInr: 440,
    accentColor: "#7c2d12",
    bottleShape: "bottle",
    keywords: ["rice", "sheath", "blight", "rust", "groundnut", "maize", "smut"],
  },
  {
    id: "copper-oxychloride",
    name: "Blitox Care (Copper Oxychloride 50% WP)",
    brandLine: "Protective Bactericide & Fungicide",
    type: "Chemical",
    crops: ["Tomato", "Cotton", "Groundnut"],
    targetDisease: "Bacterial Leaf Spot, Black Arm & Fruit Rot",
    activeIngredient: "Copper Oxychloride 50% WP",
    dosage: "2.5 g per 1 Liter of water (500 g per acre)",
    mixingInstructions:
      "Prepare thin slurry first and mix into 200 liters of water per acre. Keep sprayer agitated during application.",
    safetyPrecautions:
      "Avoid spraying during hot afternoon sun. Wear mask to avoid inhaling fine powder while mixing.",
    waitingPeriod: "7 days before harvest",
    packSize: "500 g",
    priceInr: 295,
    accentColor: "#0369a1",
    bottleShape: "pouch",
    keywords: ["bacterial", "spot", "tomato", "cotton", "black arm", "rot", "leaf"],
  },
  {
    id: "pseudomonas-fluorescens",
    name: "KisanBio Pseudomonas Fluorescens",
    brandLine: "Bio-Bactericide & Growth Promoter",
    type: "Bio/Organic",
    crops: ["Rice", "Tomato", "Groundnut"],
    targetDisease: "Rice Bacterial Leaf Blight, Blast Suppression & Wilt",
    activeIngredient: "Pseudomonas fluorescens 0.5% WP",
    dosage: "5 g per 1 Liter of water (1 kg per acre)",
    mixingInstructions:
      "Dissolve 5 g per liter of water and spray at early vegetative and panicle initiation stages, or use for seed treatment.",
    safetyPrecautions:
      "Eco-friendly bio-culture. Avoid chemical bactericide sprays within 5 days before or after application.",
    waitingPeriod: "0 days (Residue-free)",
    packSize: "1 kg",
    priceInr: 210,
    accentColor: "#047857",
    bottleShape: "pouch",
    keywords: ["rice", "bacterial", "blight", "blast", "organic", "bio", "seed"],
  },
  {
    id: "chlorantraniliprole",
    name: "Coragen Plus (Chlorantraniliprole 18.5% SC)",
    brandLine: "Long-Duration Diamide Insecticide",
    type: "Chemical",
    crops: ["Rice", "Maize", "Cotton", "Tomato"],
    targetDisease: "Rice Stem Borer, Maize Armyworm & Tomato Fruit Borer",
    activeIngredient: "Chlorantraniliprole 18.5% SC",
    dosage: "0.3 ml per 1 Liter of water (60 ml per acre)",
    mixingInstructions:
      "Shake bottle well before measuring 0.3 ml per liter. Spray uniformly at early egg-hatch or whorl damage stage.",
    safetyPrecautions: "Follow exact micro-dose. Wear gloves and wash exposed skin after spraying.",
    waitingPeriod: "14–21 days before harvest",
    packSize: "60 ml",
    priceInr: 580,
    accentColor: "#1e40af",
    bottleShape: "bottle",
    keywords: ["stem borer", "rice", "maize", "armyworm", "borer", "tomato", "cotton"],
  },
  {
    id: "neem-pongamia-bio",
    name: "Jaivik Raksha Neem + Pongamia Oil",
    brandLine: "Cold-Pressed Botanical Repellent",
    type: "Bio/Organic",
    crops: ["Groundnut", "Tomato", "Cotton", "Maize"],
    targetDisease: "Leaf Miner, Mites, Mealybug & Whitefly",
    activeIngredient: "Cold-pressed Neem Oil 60% + Pongamia Oil 35% + Emulsifier",
    dosage: "3 ml per 1 Liter of water (600 ml per acre)",
    mixingInstructions:
      "Shake bottle well and mix 3 ml per liter of water until creamy white. Spray thoroughly on leaf undersides.",
    safetyPrecautions:
      "Test on 2–3 leaves first in peak summer. Spray only in early morning or late afternoon.",
    waitingPeriod: "1 day (Natural botanical oil)",
    packSize: "500 ml",
    priceInr: 260,
    accentColor: "#4d7c0f",
    bottleShape: "bottle",
    keywords: ["groundnut", "leaf miner", "mites", "mealybug", "organic", "neem", "bio"],
  },
];

export function getPesticideById(id: string | undefined): PesticideProduct {
  return pesticideCatalog.find((p) => p.id === id) ?? pesticideCatalog[0]!;
}

export function matchPesticides(query: string, limit = 3): PesticideProduct[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return pesticideCatalog;
  const tokens = normalized.split(/[\s,?.!]+/).filter((t) => t.length > 1);
  const scored = pesticideCatalog.map((item) => {
    const haystack = [
      item.name,
      item.brandLine,
      item.type,
      item.targetDisease,
      item.activeIngredient,
      ...item.crops,
      ...item.keywords,
    ]
      .join(" ")
      .toLowerCase();
    let score = 0;
    if (haystack.includes(normalized)) score += 10;
    for (const token of tokens) {
      if (haystack.includes(token)) score += 3;
      if (item.crops.some((c) => c.toLowerCase().includes(token))) score += 4;
      if (item.targetDisease.toLowerCase().includes(token)) score += 4;
    }
    return { item, score };
  });
  const matched = scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.item);

  return matched.length > 0 ? matched : pesticideCatalog.slice(0, limit);
}

export function getPesticideImageUri(product: PesticideProduct): string {
  const shortTitle = (product.name.split("(")[0] ?? product.name).trim().slice(0, 18);
  const badgeText = product.type === "Bio/Organic" ? "BIO ORGANIC" : "CROP CARE";
  const cropTag = product.crops.slice(0, 2).join(" • ").slice(0, 18);
  const isBottle = product.bottleShape === "bottle";
  const svg = isBottle
    ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 220" width="240" height="220">
        <rect width="240" height="220" rx="18" fill="#f4f7f2"/>
        <circle cx="120" cy="115" r="76" fill="${product.accentColor}" fill-opacity="0.1"/>
        <rect x="98" y="24" width="44" height="20" rx="5" fill="#334155"/>
        <rect x="92" y="42" width="56" height="12" rx="4" fill="#475569"/>
        <path d="M84 62 C84 54 156 54 156 62 L166 86 L166 186 C166 194 160 198 152 198 L88 198 C80 198 74 194 74 186 L74 86 Z" fill="#ffffff" stroke="${product.accentColor}" stroke-width="3"/>
        <rect x="80" y="92" width="80" height="86" rx="8" fill="${product.accentColor}"/>
        <rect x="86" y="98" width="68" height="18" rx="4" fill="#ffffff" fill-opacity="0.22"/>
        <text x="120" y="110" font-family="Arial,sans-serif" font-size="9" font-weight="bold" fill="#ffffff" text-anchor="middle">${badgeText}</text>
        <text x="120" y="136" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="#ffffff" text-anchor="middle">${shortTitle}</text>
        <text x="120" y="156" font-family="Arial,sans-serif" font-size="9" fill="#e2f5ea" text-anchor="middle">${cropTag}</text>
        <text x="120" y="172" font-family="Arial,sans-serif" font-size="9" font-weight="bold" fill="#fde047" text-anchor="middle">${product.packSize}</text>
      </svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 220" width="240" height="220">
        <rect width="240" height="220" rx="18" fill="#f4f7f2"/>
        <circle cx="120" cy="115" r="76" fill="${product.accentColor}" fill-opacity="0.1"/>
        <rect x="66" y="34" width="108" height="160" rx="12" fill="#ffffff" stroke="${product.accentColor}" stroke-width="3"/>
        <line x1="66" y1="48" x2="174" y2="48" stroke="${product.accentColor}" stroke-width="2" stroke-dasharray="4 3"/>
        <rect x="74" y="58" width="92" height="124" rx="8" fill="${product.accentColor}"/>
        <rect x="82" y="68" width="76" height="20" rx="4" fill="#ffffff" fill-opacity="0.22"/>
        <text x="120" y="81" font-family="Arial,sans-serif" font-size="9" font-weight="bold" fill="#ffffff" text-anchor="middle">${badgeText}</text>
        <text x="120" y="115" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="#ffffff" text-anchor="middle">${shortTitle}</text>
        <text x="120" y="138" font-family="Arial,sans-serif" font-size="9" fill="#e2f5ea" text-anchor="middle">${cropTag}</text>
        <rect x="92" y="152" width="56" height="20" rx="10" fill="#fde047"/>
        <text x="120" y="165" font-family="Arial,sans-serif" font-size="10" font-weight="bold" fill="#14532d" text-anchor="middle">${product.packSize}</text>
      </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
