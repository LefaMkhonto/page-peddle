import {
  pgTable,
  foreignKey,
  unique,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  numeric,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const authenticator = pgTable(
  "authenticator",
  {
    credentialId: uuid().defaultRandom().notNull(),
    userId: uuid().notNull(),
    providerAccountId: text().notNull(),
    credentialPublicKey: text().notNull(),
    counter: integer().notNull(),
    credentialDeviceType: text().notNull(),
    credentialBackedUp: boolean().notNull(),
    transports: text(),
  },
  (table) => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: "authenticator_userId_user_id_fk",
    }).onDelete("cascade"),
    unique("authenticator_credentialID_unique").on(table.credentialId),
  ]
);

export const account = pgTable(
  "account",
  {
    userId: uuid().notNull(),
    type: text().notNull(),
    provider: text().notNull(),
    providerAccountId: text().notNull(),
    refreshToken: text("refresh_token"),
    accessToken: text("access_token"),
    expiresAt: integer("expires_at"),
    tokenType: text("token_type"),
    scope: text(),
    idToken: text("id_token"),
    sessionState: text("session_state"),
  },
  (table) => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: "account_userId_user_id_fk",
    }).onDelete("cascade"),
  ]
);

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
  ]
);

export const book_not_found = pgTable("book_not_found", {
  id: uuid().defaultRandom().primaryKey().notNull(),
  isbn: integer(),
  title: text(),
  added: boolean().default(false).notNull(),
  userEmail: text("user_email"),
});

export const book_search = pgTable(
  "book_search",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    title: text(),
    description: text(),
    authors: text(),
    isbn: integer(),
  },
  (table) => [unique("book_search_isbn_unique").on(table.isbn)]
);

export const books = pgTable(
  "books",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    name: text().notNull(),
    isbn: integer(),
    price: numeric({ precision: 10, scale: 2 }).notNull(),
    sold: boolean().default(false),
    delivered: boolean().default(false).notNull(),
    description: text(),
    condition: text(),
    authors: text().array().notNull(),
    pictureUrls: text("picture_urls"),
    userId: uuid("user_id"),
    schoolId: uuid("school_id"),
  },
  (table) => [
    foreignKey({
      columns: [table.schoolId],
      foreignColumns: [schools.id],
      name: "books_school_id_schools_id_fk",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: "books_user_id_user_id_fk",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
  ]
);

export const conversationMembers = pgTable(
  "conversation_members",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    memberId: uuid("member_id"),
    conversationId: uuid("conversation_id"),
    lastSeenMessageId: uuid("last_seen_message_id"),
  },
  (table) => [
    foreignKey({
      columns: [table.conversationId],
      foreignColumns: [conversations.id],
      name: "conversation_members_conversation_id_conversations_id_fk",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
    foreignKey({
      columns: [table.lastSeenMessageId],
      foreignColumns: [messages.id],
      name: "conversation_members_last_seen_message_id_messages_id_fk",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
    foreignKey({
      columns: [table.memberId],
      foreignColumns: [user.id],
      name: "conversation_members_member_id_user_id_fk",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
    unique("conversation_members_member_id_conversation_id_unique").on(
      table.memberId,
      table.conversationId
    ),
  ]
);

export const friends = pgTable(
  "friends",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    user1Id: uuid("user1_id"),
    user2Id: uuid("user2_id"),
    conversationId: uuid("conversation_id"),
  },
  (table) => [
    foreignKey({
      columns: [table.conversationId],
      foreignColumns: [conversations.id],
      name: "friends_conversation_id_conversations_id_fk",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
    foreignKey({
      columns: [table.user1Id],
      foreignColumns: [user.id],
      name: "friends_user1_id_user_id_fk",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
    foreignKey({
      columns: [table.user2Id],
      foreignColumns: [user.id],
      name: "friends_user2_id_user_id_fk",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
    unique("friends_user1_id_user2_id_unique").on(table.user1Id, table.user2Id),
  ]
);

export const imageNotFound = pgTable(
  "image_not_found",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    isbn: integer(),
    title: text(),
  },
  (table) => [unique("image_not_found_isbn_unique").on(table.isbn)]
);

export const orders = pgTable(
  "orders",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    orderNumber: text().notNull(),
    cancelDate: timestamp({ withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
    tradesafeTransactionToken: text("tradesafe_transaction_token"),
    bookId: uuid("book_id"),
    userId: uuid("user_id"),
  },
  (table) => [
    foreignKey({
      columns: [table.bookId],
      foreignColumns: [books.id],
      name: "orders_book_id_books_id_fk",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: "orders_user_id_user_id_fk",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
    unique("orders_orderNumber_unique").on(table.orderNumber),
  ]
);

export const passwordResetTokens = pgTable(
  "password_reset_tokens",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    token: text().notNull(),
    expires: timestamp({ withTimezone: true, mode: "string" }).notNull(),
    email: text().notNull(),
  },
  (table) => [
    unique("password_reset_tokens_token_key").on(table.token),
    unique("password_reset_tokens_email_key").on(table.email),
  ]
);

export const schools = pgTable(
  "schools",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    label: text().notNull(),
    value: text().notNull(),
  },
  (table) => [unique("schools_value_unique").on(table.value)]
);

export const textbookList = pgTable(
  "textbook_list",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    isbn: integer(),
    title: text(),
    imageUrl: text("image_url"),
  },
  (table) => [unique("textbook_list_isbn_unique").on(table.isbn)]
);

export const messages = pgTable(
  "messages",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    senderId: uuid("sender_id"),
    conversationId: uuid("conversation_id"),
    type: text(),
    content: text(),
    imageUrl: text("image_url"),
    createdAt: timestamp("created_at", {
      withTimezone: true,
      mode: "string",
    }).defaultNow(),
  },
  (table) => [
    foreignKey({
      columns: [table.conversationId],
      foreignColumns: [conversations.id],
      name: "messages_conversation_id_conversations_id_fk",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
    foreignKey({
      columns: [table.senderId],
      foreignColumns: [user.id],
      name: "messages_sender_id_user_id_fk",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
  ]
);

export const verificationToken = pgTable("verificationToken", {
  id: uuid().defaultRandom().primaryKey().notNull(),
  identifier: text().notNull(),
  token: text().notNull(),
  expires: timestamp({ mode: "string" }).notNull(),
});

export const user = pgTable(
  "user",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    name: text(),
    email: text(),
    emailVerified: timestamp({ mode: "string" }),
    image: text(),
    surname: text(),
    tradesafeToken: text("tradesafe_token").default('""'),
    secondHandSeller: boolean("second_hand_seller").default(false),
    firstTime: boolean("first_time").default(false),
  },
  (table) => [
    unique("user_email_unique").on(table.email),
    unique("user_tradesafe_token_key").on(table.tradesafeToken),
  ]
);

export const conversations = pgTable(
  "conversations",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    name: text(),
    bookId: uuid("book_id"),
    lastMessageId: uuid("last_message_id"),
  },
  (table) => [
    foreignKey({
      columns: [table.bookId],
      foreignColumns: [books.id],
      name: "conversations_book_id_books_id_fk",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
  ]
);

export const wishlist = pgTable(
  "wishlist",
  {
    id: uuid().defaultRandom().primaryKey().notNull(),
    bookId: uuid("book_id"),
    wishlisterId: uuid("wishlister_id"),
  },
  (table) => [
    foreignKey({
      columns: [table.bookId],
      foreignColumns: [books.id],
      name: "wishlist_book_id_books_id_fk",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
    foreignKey({
      columns: [table.wishlisterId],
      foreignColumns: [user.id],
      name: "wishlist_wishlister_id_user_id_fk",
    })
      .onUpdate("cascade")
      .onDelete("cascade"),
    unique("wishlist_book_id_wishlister_id_unique").on(
      table.bookId,
      table.wishlisterId
    ),
  ]
);

export const session = pgTable(
  "session",
  {
    sessionToken: text().primaryKey().notNull(),
    userId: uuid().notNull(),
    expires: timestamp({ mode: "string" }).notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [user.id],
      name: "session_userId_user_id_fk",
    }).onDelete("cascade"),
  ]
);
