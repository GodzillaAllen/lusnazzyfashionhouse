import { PrismaClient, ProductStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import { DEFAULT_TRANSLATIONS } from "../src/lib/i18n/dictionary";
import { LOCALES } from "../src/lib/i18n/config";

const prisma = new PrismaClient();

const IS_PROD = process.env.NODE_ENV === "production";

async function seedAdmin() {
  const email = (process.env.ADMIN_EMAIL ?? "admin@lusnazzyfashionhouse.com").toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  // In production we refuse to invent a password — it must be supplied explicitly.
  if (IS_PROD && (!password || password.length < 12)) {
    throw new Error(
      "ADMIN_PASSWORD must be set to at least 12 characters when seeding in production.",
    );
  }

  const passwordHash = await bcrypt.hash(password ?? "KachinAdmin#2026", 10);

  // Never reset an existing owner's password on reseed — only create if missing.
  const existing = await prisma.adminUser.findUnique({ where: { email } });
  if (existing) {
    await prisma.adminUser.update({
      where: { email },
      data: { role: "OWNER", active: true },
    });
    console.log(`  admin (OWNER): ${email} (existing — password untouched)`);
  } else {
    await prisma.adminUser.create({
      data: { email, passwordHash, name: "Shop Owner", role: "OWNER" },
    });
    console.log(`  admin (OWNER): ${email} (created)`);
  }

  // Demo staff accounts exist for local RBAC testing only — never in production.
  if (IS_PROD) {
    console.log("  (production: demo Manager/Staff accounts skipped)");
    return;
  }
  const demos: { email: string; name: string; role: "MANAGER" | "STAFF"; password: string }[] = [
    { email: "manager@kachinheritage.com", name: "Shop Manager", role: "MANAGER", password: "KachinManager#2026" },
    { email: "staff@kachinheritage.com", name: "Shop Staff", role: "STAFF", password: "KachinStaff#2026" },
  ];
  for (const d of demos) {
    const hash = await bcrypt.hash(d.password, 10);
    await prisma.adminUser.upsert({
      where: { email: d.email },
      update: { name: d.name, role: d.role },
      create: { email: d.email, passwordHash: hash, name: d.name, role: d.role },
    });
    console.log(`  admin (${d.role}): ${d.email}`);
  }
}

async function seedTranslations() {
  let count = 0;
  for (const [fullKey, byLocale] of Object.entries(DEFAULT_TRANSLATIONS)) {
    const dot = fullKey.indexOf(".");
    const namespace = dot > 0 ? fullKey.slice(0, dot) : "common";
    const key = dot > 0 ? fullKey.slice(dot + 1) : fullKey;
    for (const locale of LOCALES) {
      const value = byLocale[locale] ?? byLocale.en;
      await prisma.translation.upsert({
        where: { locale_namespace_key: { locale, namespace, key } },
        update: {}, // don't overwrite admin edits on reseed
        create: { locale, namespace, key, value },
      });
      count++;
    }
  }
  console.log(`  translations: ${count}`);
}

async function seedSettings() {
  const settings: Record<string, string> = {
    currency: "MMK",
    measurementUnit: "in",
    shippingFee: "5000",
    freeShippingThreshold: "200000",
    contactPhone: "+95 9 123 456 789",
    contactEmail: "hello@lusnazzyfashionhouse.com",
    contactAddress: "Myitkyina, Kachin State, Myanmar",
    facebookUrl: "https://facebook.com",
    instagramUrl: "https://instagram.com",
    announcement: "Free delivery on orders over Ks 200,000 · Handcrafted in Kachin State",
  };
  for (const [key, value] of Object.entries(settings)) {
    await prisma.siteSetting.upsert({ where: { key }, update: { value }, create: { key, value } });
  }
  console.log(`  settings: ${Object.keys(settings).length}`);
}

async function seedBanks() {
  const banks = [
    { bankName: "KBZ Bank", accountName: "LuSnazzy Fashion House", accountNumber: "0123 4567 8901 2345", note: "Main account", position: 0 },
    { bankName: "AYA Bank", accountName: "LuSnazzy Fashion House", accountNumber: "2002 1100 5566 7788", note: "", position: 1 },
    { bankName: "KBZPay", accountName: "LuSnazzy Fashion House", accountNumber: "09 765 432 100", note: "Mobile wallet", position: 2 },
    { bankName: "Wave Money", accountName: "LuSnazzy Fashion House", accountNumber: "09 765 432 100", note: "Mobile wallet", position: 3 },
  ];
  await prisma.bankAccount.deleteMany();
  for (const b of banks) await prisma.bankAccount.create({ data: b });
  console.log(`  banks: ${banks.length}`);
}

type Cat = {
  slug: string; name: string; nameMy: string; nameKac: string; description: string; image: string; position: number;
};
const CATEGORIES: Cat[] = [
  { slug: "traditional-dress", name: "Traditional Dress", nameMy: "ရိုးရာဝတ်စုံ", nameKac: "Htunghking Palawng", description: "Ceremonial and festival attire of the Kachin peoples.", image: "/images/categories/traditional-dress.svg", position: 0 },
  { slug: "handwoven-textiles", name: "Handwoven Textiles", nameMy: "လက်ရက်ကန်းအထည်", nameKac: "Lata Da Palawng", description: "Shawls, blankets and cloth woven on backstrap looms.", image: "/images/categories/handwoven-textiles.svg", position: 1 },
  { slug: "silver-jewelry", name: "Silver Jewelry", nameMy: "ငွေလက်ဝတ်ရတနာ", nameKac: "Gumhpraw Sumri", description: "Hand-worked silver ornaments, collars and headdresses.", image: "/images/categories/silver-jewelry.svg", position: 2 },
  { slug: "bags-accessories", name: "Bags & Accessories", nameMy: "အိတ်နှင့်ဆက်စပ်ပစ္စည်း", nameKac: "Hpe hte Arung", description: "Woven bags, belts and finishing touches.", image: "/images/categories/bags-accessories.svg", position: 3 },
  { slug: "mens-heritage", name: "Men's Heritage", nameMy: "အမျိုးသားဝတ်စုံ", nameKac: "La ni a Palawng", description: "Jackets, longyi and ceremonial wear for men.", image: "/images/categories/mens-heritage.svg", position: 4 },
];

type Prod = {
  slug: string; cat: string; name: string; nameMy: string; nameKac: string;
  description: string; descriptionMy: string; descriptionKac: string;
  story: string; material: string; care: string;
  price: number; compareAt?: number; stock: number; featured?: boolean;
  imgBase: string; sizes?: string[]; colors?: string[];
};

const PRODUCTS: Prod[] = [
  {
    slug: "ningwawt-ceremonial-dress", cat: "traditional-dress",
    name: "Ningwawt Ceremonial Dress", nameMy: "နင်ဝပ် ရိုးရာဝတ်စုံ", nameKac: "Ningwawt Htunghking Palawng",
    description: "A complete ceremonial ensemble in deep crimson wool with hand-woven geometric bands and silver detailing — worn for Manau and weddings.",
    descriptionMy: "နက်ရှိုင်းသော အနီရောင် သိုးမွေးဖြင့် ရက်လုပ်ထားသော ဂျီသြမေတြီပုံစံများပါ ပြည့်စုံသော ရိုးရာဝတ်စုံ။",
    descriptionKac: "Ahkyu re ai gumra hte da ai htunghking palawng, Manau hte hkungran poi ni hta hpun ai.",
    story: "Each Ningwawt is woven over many weeks on a backstrap loom, its diamonds and zigzags carrying clan motifs passed down through generations.",
    material: "Handwoven wool, silver ornaments", care: "Dry clean only. Store flat away from sunlight.",
    price: 685000, compareAt: 780000, stock: 6, featured: true, imgBase: "ningwawt-ceremonial", sizes: ["S", "M", "L", "Free Size"],
  },
  {
    slug: "manau-festival-dress", cat: "traditional-dress",
    name: "Manau Festival Dress", nameMy: "မနောပွဲ ဝတ်စုံ", nameKac: "Manau Poi Palawng",
    description: "Vivid festival dress with scarlet ground and gold-thread borders, made for the dancing grounds of the Manau.",
    descriptionMy: "မနောပွဲအတွက် ရွှေချည်ဖြင့် အနားသတ်ထားသော တောက်ပသော ဝတ်စုံ။",
    descriptionKac: "Manau nau na matu galaw ai, ahkyeng hte ja sumri hte galaw ai palawng.",
    story: "Worn shoulder to shoulder in the great circle dance, this dress is built to move and to shine under the festival sun.",
    material: "Cotton-wool blend, gold thread", care: "Hand wash cold, dry in shade.",
    price: 420000, stock: 10, featured: true, imgBase: "manau-festival-dress", sizes: ["S", "M", "L"],
  },
  {
    slug: "crimson-heritage-shawl", cat: "handwoven-textiles",
    name: "Crimson Heritage Shawl", nameMy: "အနီရောင် အမွေအနှစ် ပဝါ", nameKac: "Ahkyeng Htunghking Shawl",
    description: "A generous handwoven shawl banded in crimson, ivory and gold — equally at home over the shoulders or on the wall.",
    descriptionMy: "အနီ၊ ဆင်စွယ်ရောင်နှင့် ရွှေရောင်တို့ဖြင့် ရက်လုပ်ထားသော လက်ရက်ကန်း ပဝါ။",
    descriptionKac: "Ahkyeng, ahprang hte ja hte da ai shawl kaba.",
    story: "Woven in the hills above Myitkyina, the banded pattern marks the rhythm of the weaver's days at the loom.",
    material: "100% handspun cotton", care: "Gentle hand wash, lay flat to dry.",
    price: 145000, stock: 18, featured: true, imgBase: "handwoven-shawl-crimson", colors: ["Crimson", "Indigo", "Gold"],
  },
  {
    slug: "silver-headdress", cat: "silver-jewelry",
    name: "Kachin Silver Headdress", nameMy: "ကချင် ငွေ ဦးခေါင်းတန်ဆာ", nameKac: "Jinghpaw Gumhpraw Baw Hkrang",
    description: "A statement ceremonial headdress of hammered silver discs and coins that catch the light with every movement.",
    descriptionMy: "ရိုက်ထားသော ငွေပြားများနှင့် ဒင်္ဂါးများဖြင့် ပြုလုပ်ထားသော ဦးခေါင်းတန်ဆာ။",
    descriptionKac: "Gumhpraw pa hte sen ni hte galaw ai baw hkrang.",
    story: "Silverwork is the pride of Kachin adornment — each disc is shaped and polished by hand by a single silversmith.",
    material: "Sterling-grade silver alloy", care: "Polish with a soft cloth. Keep dry.",
    price: 560000, stock: 4, featured: true, imgBase: "silver-headdress", sizes: ["Free Size"],
  },
  {
    slug: "jinghpaw-longyi", cat: "traditional-dress",
    name: "Jinghpaw Woven Longyi", nameMy: "ဂျိန်းဖော လုံချည်", nameKac: "Jinghpaw Da Longyi",
    description: "A finely woven longyi with traditional banded motifs, tailored for everyday elegance.",
    descriptionMy: "ရိုးရာပုံစံများဖြင့် သေသပ်စွာ ရက်လုပ်ထားသော လုံချည်။",
    descriptionKac: "Htunghking pattern hte grai hkrak ai longyi.",
    story: "The everyday companion of the highlands, the longyi turns the ordinary day into something quietly ceremonial.",
    material: "Handwoven cotton", care: "Machine wash cold, gentle cycle.",
    price: 95000, stock: 25, imgBase: "jinghpaw-longyi", sizes: ["Free Size"], colors: ["Crimson", "Green", "Black"],
  },
  {
    slug: "naga-silver-collar", cat: "silver-jewelry",
    name: "Silver Coin Collar", nameMy: "ငွေဒင်္ဂါး လည်ဆွဲ", nameKac: "Gumhpraw Sen Du Hkrang",
    description: "A layered collar of silver coins and beads, worn at the throat for festivals and weddings.",
    descriptionMy: "ပွဲတော်များအတွက် လည်ပင်းတွင် ဝတ်ဆင်သော ငွေဒင်္ဂါးနှင့် ပုတီးလည်ဆွဲ။",
    descriptionKac: "Poi ni hta du kaw hpun ai gumhpraw sen hte hkrang.",
    story: "Coins are saved over years and reborn as adornment — wealth made beautiful and worn close.",
    material: "Silver alloy, glass beads", care: "Keep dry, store in a soft pouch.",
    price: 285000, stock: 7, imgBase: "naga-silver-collar", sizes: ["Free Size"],
  },
  {
    slug: "mens-heritage-jacket", cat: "mens-heritage",
    name: "Men's Heritage Jacket", nameMy: "အမျိုးသား အမွေအနှစ် ဂျာကင်", nameKac: "La ni a Htunghking Jacket",
    description: "A structured jacket in obsidian with crimson and silver trim, cut for ceremony and presence.",
    descriptionMy: "အနီနှင့် ငွေရောင်အနားသတ်ပါ မဲနက်ရောင် ဂျာကင်။",
    descriptionKac: "Ahkyeng hte gumhpraw trim hte chyang ai jacket.",
    story: "Tailored for the men who lead the Manau, with clean lines that let the silver speak.",
    material: "Wool blend, silver buttons", care: "Dry clean only.",
    price: 375000, stock: 9, imgBase: "heritage-jacket-mens", sizes: ["M", "L", "XL"],
  },
  {
    slug: "woven-shoulder-bag", cat: "bags-accessories",
    name: "Woven Shoulder Bag", nameMy: "ရက်ကန်း ပခုံးလွယ်အိတ်", nameKac: "Da Hpe",
    description: "A sturdy everyday shoulder bag in banded handwoven cloth with a braided strap.",
    descriptionMy: "ကျစ်လျစ်သော လက်ရက်ကန်း ပခုံးလွယ်အိတ်။",
    descriptionKac: "Shani shagu jai lang na matu da ai hpe.",
    story: "The n'hpye carries everything from market herbs to festival finery — a quiet workhorse of Kachin life.",
    material: "Handwoven cotton, cotton strap", care: "Spot clean.",
    price: 68000, stock: 30, featured: true, imgBase: "woven-shoulder-bag", colors: ["Crimson", "Natural", "Indigo"],
  },
  {
    slug: "bridal-silver-set", cat: "silver-jewelry",
    name: "Bridal Silver Set", nameMy: "မင်္ဂလာ ငွေတန်ဆာ အစုံ", nameKac: "Hkungran Gumhpraw Set",
    description: "A complete bridal adornment set — collar, earrings and headpiece — in gleaming hand-worked silver.",
    descriptionMy: "လည်ဆွဲ၊ နားကပ်နှင့် ဦးခေါင်းတန်ဆာ ပါဝင်သော မင်္ဂလာ ငွေတန်ဆာအစုံ။",
    descriptionKac: "Du hkrang, na hkrang hte baw hkrang lawm ai hkungran gumhpraw set.",
    story: "Generations of brides have walked into marriage wrapped in silver light — this set continues the line.",
    material: "Silver alloy", care: "Polish gently, store dry.",
    price: 920000, compareAt: 1050000, stock: 3, featured: true, imgBase: "bridal-silver-set", sizes: ["Free Size"],
  },
  {
    slug: "highland-wool-skirt", cat: "traditional-dress",
    name: "Highland Wool Skirt", nameMy: "တောင်တန်း သိုးမွေးစ", nameKac: "Bum Ga Gumra Skirt",
    description: "A warm wrap skirt in dense crimson wool with woven borders, made for the cool of the hills.",
    descriptionMy: "တောင်တန်းအေးမြမှုအတွက် ရက်လုပ်ထားသော နွေးထွေးသော သိုးမွေးစ။",
    descriptionKac: "Bum ga katsi na matu galaw ai lum ai gumra skirt.",
    story: "Thick enough for the highland mornings, patterned for the eye — warmth that never forgets beauty.",
    material: "Handwoven wool", care: "Dry clean or gentle hand wash.",
    price: 210000, stock: 12, imgBase: "highland-wool-skirt", sizes: ["S", "M", "L"],
  },
  {
    slug: "embroidered-blouse", cat: "traditional-dress",
    name: "Embroidered Heritage Blouse", nameMy: "ပန်းထိုး အင်္ကျီ", nameKac: "Embroider Palawng",
    description: "A fitted blouse with fine hand embroidery at the collar and cuffs, pairing with skirt or longyi.",
    descriptionMy: "လည်စည်းနှင့် လက်ဖျားတွင် လက်ဖြင့်ပန်းထိုးထားသော အင်္ကျီ။",
    descriptionKac: "Du hte lata kaw lata hte chyoi ai palawng.",
    story: "The embroidery names the maker as surely as a signature — no two collars are ever quite alike.",
    material: "Cotton, silk thread", care: "Hand wash cold.",
    price: 125000, stock: 16, imgBase: "embroidered-blouse", sizes: ["XS", "S", "M", "L"],
  },
  {
    slug: "ceremonial-silver-belt", cat: "bags-accessories",
    name: "Ceremonial Silver Belt", nameMy: "ရိုးရာ ငွေခါးပတ်", nameKac: "Htunghking Gumhpraw Sumri Belt",
    description: "A ceremonial belt of linked silver plates that completes a festival ensemble at the waist.",
    descriptionMy: "ပွဲတော်ဝတ်စုံကို ဖြည့်စွက်ပေးသော ငွေပြားများ ဆက်ထားသော ခါးပတ်။",
    descriptionKac: "Poi palawng hpe shakawng ya ai gumhpraw pa belt.",
    story: "Worn low at the waist, the plates chime softly with each step on the dancing ground.",
    material: "Silver alloy, woven backing", care: "Wipe clean, keep dry.",
    price: 340000, stock: 5, imgBase: "ceremonial-belt-silver", sizes: ["Free Size"],
  },
];

type MField = { label: string; labelMy?: string; labelKac?: string; required?: boolean };

// Made-to-measure config per product slug: tailoring surcharge + measurement fields.
const CUSTOM: Record<string, { surcharge: number; fields: MField[] }> = {
  "ningwawt-ceremonial-dress": {
    surcharge: 35000,
    fields: [
      { label: "Bust", labelMy: "ရင်အုံ" },
      { label: "Waist", labelMy: "ခါး" },
      { label: "Hip", labelMy: "တင်ပါး" },
      { label: "Dress Length", labelMy: "ဝတ်စုံအလျား" },
    ],
  },
  "manau-festival-dress": {
    surcharge: 30000,
    fields: [
      { label: "Bust", labelMy: "ရင်အုံ" },
      { label: "Waist", labelMy: "ခါး" },
      { label: "Hip", labelMy: "တင်ပါး" },
      { label: "Length", labelMy: "အလျား" },
    ],
  },
  "embroidered-blouse": {
    surcharge: 18000,
    fields: [
      { label: "Bust", labelMy: "ရင်အုံ" },
      { label: "Waist", labelMy: "ခါး" },
      { label: "Shoulder", labelMy: "ပခုံး" },
      { label: "Sleeve Length", labelMy: "လက်မောင်းအလျား" },
    ],
  },
  "highland-wool-skirt": {
    surcharge: 20000,
    fields: [
      { label: "Waist", labelMy: "ခါး" },
      { label: "Hip", labelMy: "တင်ပါး" },
      { label: "Length", labelMy: "အလျား" },
    ],
  },
  "jinghpaw-longyi": {
    surcharge: 12000,
    fields: [
      { label: "Waist", labelMy: "ခါး" },
      { label: "Hip", labelMy: "တင်ပါး" },
      { label: "Length", labelMy: "အလျား" },
    ],
  },
  "mens-heritage-jacket": {
    surcharge: 40000,
    fields: [
      { label: "Chest", labelMy: "ရင်အုံ" },
      { label: "Shoulder", labelMy: "ပခုံး" },
      { label: "Sleeve Length", labelMy: "လက်မောင်းအလျား" },
      { label: "Jacket Length", labelMy: "ဂျာကင်အလျား" },
    ],
  },
};

async function seedCatalog() {
  const catIds: Record<string, string> = {};
  for (const c of CATEGORIES) {
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, nameMy: c.nameMy, nameKac: c.nameKac, description: c.description, imageUrl: c.image, position: c.position },
      create: { slug: c.slug, name: c.name, nameMy: c.nameMy, nameKac: c.nameKac, description: c.description, imageUrl: c.image, position: c.position },
    });
    catIds[c.slug] = cat.id;
  }

  for (const p of PRODUCTS) {
    const custom = CUSTOM[p.slug];
    const customData = {
      allowCustomSize: !!custom,
      customSizeSurcharge: custom?.surcharge ?? 0,
    };

    const existing = await prisma.product.findUnique({ where: { slug: p.slug } });
    if (existing) {
      await prisma.product.update({
        where: { slug: p.slug },
        data: { price: p.price, compareAtPrice: p.compareAt ?? null, stock: p.stock, featured: !!p.featured, ...customData },
      });
      // Refresh measurement fields
      await prisma.measurementField.deleteMany({ where: { productId: existing.id } });
      if (custom) {
        await prisma.measurementField.createMany({
          data: custom.fields.map((f, i) => ({
            productId: existing.id,
            label: f.label,
            labelMy: f.labelMy ?? null,
            labelKac: f.labelKac ?? null,
            required: f.required ?? true,
            position: i,
          })),
        });
      }
      continue;
    }
    await prisma.product.create({
      data: {
        slug: p.slug,
        name: p.name, nameMy: p.nameMy, nameKac: p.nameKac,
        description: p.description, descriptionMy: p.descriptionMy, descriptionKac: p.descriptionKac,
        story: p.story, material: p.material, care: p.care,
        origin: "Kachin State, Myanmar",
        price: p.price, compareAtPrice: p.compareAt ?? null,
        stock: p.stock, featured: !!p.featured, status: ProductStatus.ACTIVE,
        categoryId: catIds[p.cat],
        ...customData,
        images: {
          create: [1, 2, 3].map((i) => ({
            url: `/images/products/${p.imgBase}-${i}.svg`,
            alt: `${p.name} — view ${i}`,
            position: i - 1,
          })),
        },
        variants: {
          create: buildVariants(p),
        },
        measurementFields: custom
          ? {
              create: custom.fields.map((f, i) => ({
                label: f.label,
                labelMy: f.labelMy ?? null,
                labelKac: f.labelKac ?? null,
                required: f.required ?? true,
                position: i,
              })),
            }
          : undefined,
      },
    });
  }
  console.log(`  categories: ${CATEGORIES.length}, products: ${PRODUCTS.length}`);
}

function buildVariants(p: Prod) {
  const sizes = p.sizes ?? [];
  const colors = p.colors ?? [];
  const variants: { size?: string; color?: string; stock: number }[] = [];
  if (sizes.length && colors.length) {
    for (const s of sizes) for (const c of colors) variants.push({ size: s, color: c, stock: Math.ceil(p.stock / (sizes.length * colors.length)) });
  } else if (sizes.length) {
    for (const s of sizes) variants.push({ size: s, stock: Math.ceil(p.stock / sizes.length) });
  } else if (colors.length) {
    for (const c of colors) variants.push({ color: c, stock: Math.ceil(p.stock / colors.length) });
  }
  return variants;
}

async function main() {
  console.log("Seeding LuSnazzy Fashion House…");
  await seedAdmin();
  await seedTranslations();
  await seedSettings();
  await seedBanks();
  await seedCatalog();
  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
