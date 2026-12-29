import { menuItems as staticMenuItems } from "../../app/data/menu";
import { branches as staticBranches } from "../../app/data/branches";
import { getDb, schema } from "./index";

async function seed() {
  const db = getDb();
  if (!db) {
    console.error("DATABASE_URL is not configured. Aborting seed.");
    process.exit(1);
  }

  console.log(`Seeding ${staticMenuItems.length} menu items...`);
  for (const item of staticMenuItems) {
    await db
      .insert(schema.menuItems)
      .values({
        id: item.id,
        name: item.name,
        description: item.description,
        category: item.category,
        subcategory: item.subcategory ?? null,
        priceSmall: item.prices.small ?? null,
        priceMedium: item.prices.medium ?? null,
        priceLarge: item.prices.large ?? null,
        priceDefault: item.prices.default ?? null,
        image: item.image ?? null,
        iconKind: item.iconKind ?? null,
        isVeg: item.isVeg,
        isCustomizable: Boolean(item.isCustomizable),
        spicy: Boolean(item.spicy),
        bestseller: Boolean(item.bestseller),
        serves: item.serves ?? null,
        includes: item.includes ?? null,
        savings: item.savings ?? null,
        isAvailable: true,
      })
      .onConflictDoNothing();
  }

  console.log(`Seeding ${staticBranches.length} branches...`);
  for (const branch of staticBranches) {
    await db
      .insert(schema.branches)
      .values({
        id: branch.id,
        name: branch.name,
        state: branch.state,
        lat: branch.lat,
        lng: branch.lng,
        isHq: Boolean(branch.isHQ),
        isOpen: true,
      })
      .onConflictDoNothing();
  }

  console.log("Seeding sample coupons...");
  const sampleCoupons = [
    {
      code: "WELCOME10",
      description: "10% off your first order (up to ₹100)",
      type: "percent" as const,
      value: 10,
      minOrder: 199,
      maxDiscount: 100,
      isActive: true,
    },
    {
      code: "FLAT50",
      description: "Flat ₹50 off on orders above ₹349",
      type: "flat" as const,
      value: 50,
      minOrder: 349,
      maxDiscount: null,
      isActive: true,
    },
  ];

  for (const coupon of sampleCoupons) {
    await db.insert(schema.coupons).values(coupon).onConflictDoNothing();
  }

  console.log("Seed complete.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
