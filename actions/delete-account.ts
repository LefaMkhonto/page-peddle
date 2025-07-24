"use server";

import { getXataClient } from "@/src/xata";

const xata = getXataClient();

export const deleteAccount = async (email: string) => {
  try {
    const user = await xata.db.nextauth_users
      .filter({
        email: email,
      })
      .getFirst();

    if (user) {
      // Fetch all books associated with the user
      const books = await xata.db.Book.filter({
        user_id: user.id,
      }).getMany();

      // Fetch all the orders associated with the user
      const orders = await xata.db.orders
        .filter({
          user_id: user.id,
        })
        .getMany();

      // const conversationMembers = await xata.db.conversationMembers
      //   .filter({
      //     memberId: user.id,
      //   })
      //   .getMany();
      // const friends1 = await xata.db.friends
      //   .filter({
      //     user1: user.id,
      //   })
      //   .getMany();
      // const friends2 = await xata.db.friends
      //   .filter({
      //     user2: user.id,
      //   })
      //   .getMany();
      // const messages = await xata.db.messages
      //   .filter({
      //     senderId: user.id,
      //   })
      //   .getMany();

      // Extract book IDs to delete them
      if (books) {
        const bookIds = books.map((book: any) => book.id);
        await xata.db.Book.delete(bookIds);
      }

      // Extract order IDs to delete them
      if (orders) {
        const orderIds = await Promise.all(
          orders.map(async (order) => {
            // Update the book's sold status to false before deleting the order
            if (order.book_id && order.book_id.id) {
              const bookId = order.book_id.id;
              await xata.db.Book.update(bookId, {
                sold: false,
              });
            }
            return order.id;
          })
        );
        await xata.db.orders.delete(orderIds);
      }
      // Extract conversationmember IDs to delete them
      // if (conversationMembers) {
      //   const conversationMemberIds = conversationMembers.map(
      //     (conversationMember) => conversationMember.id
      //   );

      //   await xata.db.conversationMembers.delete(conversationMemberIds);
      // }
      // // Extract friend IDs to delete them
      // if (friends1) {
      //   const friends1Ids = friends1.map((friend1) => friend1.id);
      //   await xata.db.friends.delete(friends1Ids);
      //   const friends1ConversationIds = friends1
      //     .map((friend1) => friend1?.conversationId?.id)
      //     .filter((id): id is string => !!id);
      //   if (friends1ConversationIds.length > 0) {
      //     const otherMembers = await xata.db.conversationMembers
      //       .filter({
      //         conversationId: friends1ConversationIds,
      //       })
      //       .getAll();
      //     await xata.db.conversationMembers.delete(otherMembers);
      //     await xata.db.conversations.delete(friends1ConversationIds);
      //   }
      // }
      // if (friends2) {
      //   const friends2Ids = friends2.map((friend2) => friend2.id);
      //   await xata.db.friends.delete(friends2Ids);
      //   const friends2ConversationIds = friends2
      //     .map((friend2) => friend2?.conversationId?.id)
      //     .filter((id): id is string => !!id);
      //   const otherMembers = await xata.db.conversationMembers
      //     .filter({
      //       conversationId: friends2ConversationIds,
      //     })
      //     .getAll();
      //   await xata.db.conversationMembers.delete(otherMembers);

      //   if (friends2ConversationIds.length > 0) {
      //     await xata.db.conversations.delete(friends2ConversationIds);
      //   }
      // }
      // // Extract messages IDs to delete them
      // if (messages) {
      //   const messagesIds = messages.map((message) => message.id);
      //   await xata.db.messages.delete(messagesIds);
      // }

      // Delete the user account
      await xata.db.nextauth_users.delete(user.id);

      return { success: "Account and all associated books deleted" };
    } else {
      return { error: "User not found" };
    }
  } catch (error) {
    console.error("Error deleting account:", error);
    return { error: "An error occurred while deleting the account" };
  }
};
