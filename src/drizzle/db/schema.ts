import {
  pgTable,
  unique,
  uuid,
  text,
  timestamp,
  integer,
  primaryKey,
  boolean,
  numeric,
  bigint,
} from "drizzle-orm/pg-core";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";

import type { AdapterAccountType } from "@auth/core/adapters";
import { number } from "zod";

const connectionString = "postgres://postgres:postgres@localhost:5432/drizzle";
const pool = postgres(connectionString, { max: 1 });

export const db = drizzle(pool);

export const banks = pgTable(
  "banks",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    value: text().default("").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    label: text().default("").notNull(),
  },
  (table) => [
    unique("banks_value_key").on(table.value),
    unique("banks_label_key").on(table.label),
  ],
);

export const users = pgTable(
  "users",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    name: text(),
    email: text(),
    emailVerified: timestamp({ withTimezone: true, mode: "string" }),
    image: text(),
    surname: text(),
    tradesafeToken: text("tradesafe_token").default('""'),
    secondHandSeller: boolean("second_hand_seller").default(false),
    password: text(),
    number_of_sales: integer("number_of_sales").default(0).notNull(),
    firstTime: boolean("first_time").default(false),
    admin: boolean("admin").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    unique("user_email_unique").on(table.email),
    unique("user_tradesafe_token_key").on(table.tradesafeToken),
  ],
);

export const accounts = pgTable(
  "account",
  {
    userId: uuid("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccountType>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("providerAccountId").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: timestamp("expires_at", { withTimezone: true, mode: "string" }),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => [
    {
      compoundKey: primaryKey({
        columns: [account.provider, account.providerAccountId],
      }),
    },
  ],
);

export const session = pgTable("session", {
  sessionToken: text("sessionToken").primaryKey(),
  userId: uuid("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", {
    withTimezone: true,
    mode: "string",
  }).notNull(),
});

export const verificationTokens = pgTable(
  "verificationToken",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", {
      withTimezone: true,
      mode: "string",
    }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (verificationToken) => [
    {
      compositePk: primaryKey({
        columns: [verificationToken.identifier, verificationToken.token],
      }),
    },
  ],
);

export const authenticators = pgTable(
  "authenticator",
  {
    credentialID: uuid("credentialID").defaultRandom().notNull().unique(),
    userId: uuid("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    providerAccountId: text("providerAccountId").notNull(),
    credentialPublicKey: text("credentialPublicKey").notNull(),
    counter: integer("counter").notNull(),
    credentialDeviceType: text("credentialDeviceType").notNull(),
    credentialBackedUp: boolean("credentialBackedUp").notNull(),
    transports: text("transports"),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (authenticator) => [
    {
      compositePK: primaryKey({
        columns: [authenticator.userId, authenticator.credentialID],
      }),
    },
  ],
);

// NOTE:
// The following tables are intentionally NOT redefined here:
// - users
// - accounts
// - sessions
// - verificationTokens
// They remain exactly as in your current Supabase schema
// to avoid breaking existing NextAuth/Auth.js behaviour.

/* =========================
   CORE DOMAIN TABLES
========================= */

/* =========================
   CORE DOMAIN TABLES
========================= */

export const schools = pgTable(
  "schools",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    label: text("label").notNull(),
    value: text("value").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (t) => [unique().on(t.value)],
);

export const books = pgTable("books", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  isbn: bigint("isbn", { mode: "number" }),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  sold: boolean("sold").default(false),
  delivered: boolean("delivered").default(false).notNull(),
  description: text("description"),
  condition: text("condition"),
  authors: text("authors").array().notNull(),
  pictureUrls: text("picture_urls"), // Supabase Storage paths / URLs
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
  userId: uuid("user_id").references(() => users.id, {
    onDelete: "cascade",
    onUpdate: "cascade",
  }),
  schoolId: uuid("school_id").references(() => schools.id, {
    onDelete: "cascade",
    onUpdate: "cascade",
  }),
});

export const newBooks = pgTable("new_books", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  isbn: bigint("isbn", { mode: "number" }).unique().notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  description: text("description"),
  authors: text("authors").array(),
  pictureUrls: text("picture_urls"),
  stock: integer("stock").notNull().default(0),
  publisher: text("publisher"),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
  orders: integer("orders").default(0).notNull(),
});

export const orders = pgTable("orders", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderNumber: text("orderNumber").unique().notNull(),
  cancelDate: timestamp("cancelDate", { withTimezone: true })
    .defaultNow()
    .notNull(),
  tradesafeTransactionToken: text("tradesafe_transaction_token"),
  bookId: uuid("book_id").references(() => books.id, {
    onDelete: "cascade",
    onUpdate: "cascade",
  }),
  userId: uuid("user_id").references(() => users.id, {
    onDelete: "cascade",
    onUpdate: "cascade",
  }),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
});

export const newBookOrders = pgTable("new_book_orders", {
  id: uuid("id").defaultRandom().primaryKey(),
  tradesafeTransactionToken: text("tradesafe_transaction_token"),
  deliveryLink: text("delivery_link"),
  recieved: boolean("recieved").default(false).notNull(),
  delivery: boolean("delivery").default(false).notNull(),
  cancelled: boolean("cancelled").default(false).notNull(),
  newBookIds: text("new_book_ids").array(),
  street: text("street"),
  city: text("city"),
  town: text("town"),
  province: text("province"),
  postalCode: text("postal_code"),
  deliveryFee: numeric("delivery_fee", { precision: 10, scale: 2 }),
  estimatedTotalWeightKg: numeric("estimated_total_weight_kg", {
    precision: 10,
    scale: 2,
  }),
  deliveryPricingModel: text("delivery_pricing_model"),
  userId: uuid("user_id").references(() => users.id, {
    onDelete: "cascade",
    onUpdate: "cascade",
  }),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
});

export const newBookCart = pgTable("new_book_cart", {
  id: uuid("id").defaultRandom().primaryKey(),
  newBookId: uuid("new_book_id").references(() => newBooks.id, {
    onDelete: "cascade",
    onUpdate: "cascade",
  }),
  userId: uuid("user_id").references(() => users.id, {
    onDelete: "cascade",
    onUpdate: "cascade",
  }),
  street: text("street"),
  city: text("city"),
  town: text("town"),
  province: text("province"),
  postalCode: text("postal_code"),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
});

export const wishlist = pgTable(
  "wishlist",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    bookId: uuid("book_id").references(() => books.id, {
      onDelete: "cascade",
      onUpdate: "cascade",
    }),
    wishlisterId: uuid("wishlister_id").references(() => users.id, {
      onDelete: "cascade",
      onUpdate: "cascade",
    }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (t) => [unique().on(t.bookId, t.wishlisterId)],
);

/* =========================
   CHAT / MESSAGING
========================= */

export const conversations = pgTable("conversations", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name"),
  bookId: uuid("book_id").references(() => books.id, {
    onDelete: "cascade",
    onUpdate: "cascade",
  }),
  lastMessageId: uuid("last_message_id"),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
});

export const messages = pgTable("messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  senderId: uuid("sender_id").references(() => users.id, {
    onDelete: "cascade",
    onUpdate: "cascade",
  }),
  conversationId: uuid("conversation_id").references(() => conversations.id, {
    onDelete: "cascade",
    onUpdate: "cascade",
  }),
  type: text("type"),
  content: text("content"),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const conversationMembers = pgTable(
  "conversation_members",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    memberId: uuid("member_id").references(() => users.id, {
      onDelete: "cascade",
      onUpdate: "cascade",
    }),
    conversationId: uuid("conversation_id").references(() => conversations.id, {
      onDelete: "cascade",
      onUpdate: "cascade",
    }),
    lastSeenMessageId: uuid("last_seen_message_id").references(
      () => messages.id,
      {
        onDelete: "cascade",
        onUpdate: "cascade",
      },
    ),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (t) => [unique().on(t.memberId, t.conversationId)],
);

export const friends = pgTable(
  "friends",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    user1Id: uuid("user1_id").references(() => users.id, {
      onDelete: "cascade",
      onUpdate: "cascade",
    }),
    user2Id: uuid("user2_id").references(() => users.id, {
      onDelete: "cascade",
      onUpdate: "cascade",
    }),
    conversationId: uuid("conversation_id").references(() => conversations.id, {
      onDelete: "cascade",
      onUpdate: "cascade",
    }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (t) => [unique().on(t.user1Id, t.user2Id)],
);

/* =========================
   SEARCH / SUPPORT TABLES
========================= */

export const bookSearch = pgTable("book_search", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title"),
  description: text("description"),
  authors: text("authors"),
  isbn: bigint("isbn", { mode: "number" }).unique(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
});

export const bookNotFound = pgTable("book_not_found", {
  id: uuid("id").defaultRandom().primaryKey(),
  isbn: bigint("isbn", { mode: "number" }),
  title: text("title"),
  added: boolean("added").default(false).notNull(),
  userEmail: text("user_email"),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
});

export const textbookList = pgTable("textbook_list", {
  id: uuid("id").defaultRandom().primaryKey(),
  isbn: bigint("isbn", { mode: "number" }).unique(),
  title: text("title"),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
});

export const imageNotFound = pgTable("image_not_found", {
  id: uuid("id").defaultRandom().primaryKey(),
  isbn: bigint("isbn", { mode: "number" }).unique(),
  title: text("title"),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
});

export const passwordResetTokens = pgTable(
  "password_reset_tokens",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    token: text("token").notNull(),
    expires: timestamp("expires", {
      withTimezone: true,
      mode: "string",
    }).notNull(),
    email: text("email").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    unique("password_reset_tokens_token_key").on(table.token),
    unique("password_reset_tokens_email_key").on(table.email),
  ],
);
