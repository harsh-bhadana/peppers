import {
  pgTable,
  text,
  integer,
  boolean,
  doublePrecision,
  timestamp,
  jsonb,
  index,
  uniqueIndex,
  pgEnum,
} from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", ["customer", "admin"]);
export const orderStatusEnum = pgEnum("order_status", [
  "placed",
  "confirmed",
  "preparing",
  "baking",
  "out_for_delivery",
  "delivered",
  "cancelled",
]);
export const fulfillmentTypeEnum = pgEnum("fulfillment_type", [
  "delivery",
  "pickup",
]);
export const paymentMethodEnum = pgEnum("payment_method", [
  "cod",
  "upi",
  "card",
]);
export const couponTypeEnum = pgEnum("coupon_type", ["flat", "percent"]);

export const users = pgTable(
  "users",
  {
    id: text("id").primaryKey(),
    phone: text("phone").notNull(),
    name: text("name"),
    email: text("email"),
    role: userRoleEnum("role").notNull().default("customer"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [uniqueIndex("users_phone_idx").on(table.phone)]
);

export const addresses = pgTable(
  "addresses",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    line1: text("line1").notNull(),
    line2: text("line2"),
    city: text("city").notNull(),
    state: text("state").notNull(),
    pincode: text("pincode").notNull(),
    isDefault: boolean("is_default").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("addresses_user_id_idx").on(table.userId)]
);

export const menuItems = pgTable(
  "menu_items",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    description: text("description").notNull(),
    category: text("category").notNull(),
    subcategory: text("subcategory"),
    priceSmall: integer("price_small"),
    priceMedium: integer("price_medium"),
    priceLarge: integer("price_large"),
    priceDefault: integer("price_default"),
    image: text("image"),
    iconKind: text("icon_kind"),
    isVeg: boolean("is_veg").notNull().default(true),
    isCustomizable: boolean("is_customizable").notNull().default(false),
    spicy: boolean("spicy").notNull().default(false),
    bestseller: boolean("bestseller").notNull().default(false),
    serves: text("serves"),
    includes: jsonb("includes").$type<string[]>(),
    savings: text("savings"),
    isAvailable: boolean("is_available").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("menu_items_category_idx").on(table.category),
    index("menu_items_bestseller_idx").on(table.bestseller),
  ]
);

export const branches = pgTable(
  "branches",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    state: text("state").notNull(),
    lat: doublePrecision("lat").notNull(),
    lng: doublePrecision("lng").notNull(),
    isHq: boolean("is_hq").notNull().default(false),
    isOpen: boolean("is_open").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("branches_state_idx").on(table.state)]
);

export const coupons = pgTable(
  "coupons",
  {
    code: text("code").primaryKey(),
    description: text("description").notNull(),
    type: couponTypeEnum("type").notNull(),
    value: integer("value").notNull(),
    minOrder: integer("min_order").notNull().default(0),
    maxDiscount: integer("max_discount"),
    isActive: boolean("is_active").notNull().default(true),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("coupons_active_idx").on(table.isActive)]
);

export const orders = pgTable(
  "orders",
  {
    id: text("id").primaryKey(),
    orderNumber: text("order_number").notNull(),
    userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
    branchId: text("branch_id").references(() => branches.id, {
      onDelete: "set null",
    }),
    status: orderStatusEnum("status").notNull().default("placed"),
    fulfillmentType: fulfillmentTypeEnum("fulfillment_type").notNull(),
    paymentMethod: paymentMethodEnum("payment_method").notNull(),
    subtotal: integer("subtotal").notNull(),
    discount: integer("discount").notNull().default(0),
    cgst: integer("cgst").notNull(),
    sgst: integer("sgst").notNull(),
    deliveryFee: integer("delivery_fee").notNull().default(0),
    total: integer("total").notNull(),
    couponCode: text("coupon_code").references(() => coupons.code, {
      onDelete: "set null",
    }),
    customerPhone: text("customer_phone").notNull(),
    deliveryAddress: jsonb("delivery_address").$type<{
      line1: string;
      line2?: string;
      city: string;
      state: string;
      pincode: string;
    }>(),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("orders_number_idx").on(table.orderNumber),
    index("orders_user_id_idx").on(table.userId),
    index("orders_status_idx").on(table.status),
  ]
);

export const orderItems = pgTable(
  "order_items",
  {
    id: text("id").primaryKey(),
    orderId: text("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    menuItemId: text("menu_item_id").references(() => menuItems.id, {
      onDelete: "set null",
    }),
    name: text("name").notNull(),
    size: text("size"),
    quantity: integer("quantity").notNull(),
    unitPrice: integer("unit_price").notNull(),
    customizations: jsonb("customizations").$type<Record<string, unknown>>(),
  },
  (table) => [index("order_items_order_id_idx").on(table.orderId)]
);

export const reviews = pgTable(
  "reviews",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
    authorName: text("author_name").notNull(),
    rating: integer("rating").notNull(),
    comment: text("comment").notNull(),
    branchId: text("branch_id").references(() => branches.id, {
      onDelete: "set null",
    }),
    isApproved: boolean("is_approved").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("reviews_approved_idx").on(table.isApproved)]
);

export const contactMessages = pgTable("contact_messages", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  subject: text("subject"),
  message: text("message").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
