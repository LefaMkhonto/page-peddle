import { relations } from "drizzle-orm/relations";
import {
  user,
  authenticator,
  account,
  schools,
  books,
  conversations,
  conversationMembers,
  messages,
  friends,
  orders,
  wishlist,
  session,
} from "./schema";

export const authenticatorRelations = relations(authenticator, ({ one }) => ({
  user: one(user, {
    fields: [authenticator.userId],
    references: [user.id],
  }),
}));

export const userRelations = relations(user, ({ many }) => ({
  authenticators: many(authenticator),
  accounts: many(account),
  books: many(books),
  conversationMembers: many(conversationMembers),
  friends_user1Id: many(friends, {
    relationName: "friends_user1Id_user_id",
  }),
  friends_user2Id: many(friends, {
    relationName: "friends_user2Id_user_id",
  }),
  orders: many(orders),
  messages: many(messages),
  wishlists: many(wishlist),
  sessions: many(session),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}));

export const booksRelations = relations(books, ({ one, many }) => ({
  school: one(schools, {
    fields: [books.schoolId],
    references: [schools.id],
  }),
  user: one(user, {
    fields: [books.userId],
    references: [user.id],
  }),
  orders: many(orders),
  conversations: many(conversations),
  wishlists: many(wishlist),
}));

export const schoolsRelations = relations(schools, ({ many }) => ({
  books: many(books),
}));

export const conversationMembersRelations = relations(
  conversationMembers,
  ({ one }) => ({
    conversation: one(conversations, {
      fields: [conversationMembers.conversationId],
      references: [conversations.id],
    }),
    message: one(messages, {
      fields: [conversationMembers.lastSeenMessageId],
      references: [messages.id],
    }),
    user: one(user, {
      fields: [conversationMembers.memberId],
      references: [user.id],
    }),
  })
);

export const conversationsRelations = relations(
  conversations,
  ({ one, many }) => ({
    conversationMembers: many(conversationMembers),
    friends: many(friends),
    messages: many(messages),
    book: one(books, {
      fields: [conversations.bookId],
      references: [books.id],
    }),
  })
);

export const messagesRelations = relations(messages, ({ one, many }) => ({
  conversationMembers: many(conversationMembers),
  conversation: one(conversations, {
    fields: [messages.conversationId],
    references: [conversations.id],
  }),
  user: one(user, {
    fields: [messages.senderId],
    references: [user.id],
  }),
}));

export const friendsRelations = relations(friends, ({ one }) => ({
  conversation: one(conversations, {
    fields: [friends.conversationId],
    references: [conversations.id],
  }),
  user_user1Id: one(user, {
    fields: [friends.user1Id],
    references: [user.id],
    relationName: "friends_user1Id_user_id",
  }),
  user_user2Id: one(user, {
    fields: [friends.user2Id],
    references: [user.id],
    relationName: "friends_user2Id_user_id",
  }),
}));

export const ordersRelations = relations(orders, ({ one }) => ({
  book: one(books, {
    fields: [orders.bookId],
    references: [books.id],
  }),
  user: one(user, {
    fields: [orders.userId],
    references: [user.id],
  }),
}));

export const wishlistRelations = relations(wishlist, ({ one }) => ({
  book: one(books, {
    fields: [wishlist.bookId],
    references: [books.id],
  }),
  user: one(user, {
    fields: [wishlist.wishlisterId],
    references: [user.id],
  }),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}));
