"use server";

import { getXataClient } from "@/src/xata";
import gen from "@codedipper/random-code";
const xata = getXataClient();
const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
export const handleSubmitBookInformation = async (
  conversationID: string | null,
  userID: string | null,
  sellerID: string | null | undefined,
  sellerEmail: string | null | undefined,
  sellerName: string | null | undefined,
  userName: string | null | undefined,
  bookID: string | undefined,
  imageSrc: string | null | undefined,
  userEmail: string | null | undefined,
  isbn: number | null | undefined,
  school: string | null | undefined,
  name: string | null | undefined
) => {
  let date = new Date();
  date.setDate(date.getDate() + 7);

  const OrderNumber = gen();

  const users = await xata.db.Book.filter({
    user_id: userID,
    id: bookID,
  }).getMany();

  if (users.length != 0) {
    return { submittedBooks: true };
  } else {
    const createOrder = xata.db.orders.create({
      user_id: userID,
      book_id: bookID,
      orderNumber: OrderNumber,
      cancelDate: date,
    });
    await fetch(`https://pagepeddle.co.za/api/emails/orderBook`, {
      method: "POST",
      body: JSON.stringify({
        buyerName: userName,
        orderNumber: OrderNumber,
        imagesrc: imageSrc,
        email: userEmail,
        Isbn: isbn,
        school: school,
        sellerName: sellerName,
        sellerEmail: sellerEmail,
        title: name,
        bookID: bookID,
      }),
    });
    await fetch(`https://pagepeddle.co.za/api/emails/orderedBook`, {
      method: "POST",
      body: JSON.stringify({
        buyerName: userName, //use name of the seller
        buyerEmail: userEmail, //use email of the seller
        imagesrc: imageSrc,
        email: sellerEmail,
        Isbn: isbn,
        school: school,
        merchantName: sellerName,
        title: name,
        bookID: bookID,
      }),
    });
    if (bookID != undefined) {
      const update = xata.db.Book.update(bookID, {
        sold: true,
      });
    }
    const wishlistItems = await xata.db.wishlist
      .filter({
        book: bookID,
      })
      .getMany();

    const wishlistIDs = wishlistItems.map(
      (wishlist: { id: string }) => wishlist.id
    );
    await xata.db.wishlist.delete(wishlistIDs);

    const existingConversation = conversationID
      ? await xata.db.conversations.read(conversationID)
      : null;

    if (!existingConversation) {
      const conversationId = await xata.db.conversations.create({});

      await xata.db.friends.create({
        user1: userID,
        user2: sellerID,
        conversationId: conversationId.id,
      });

      await xata.db.conversationMembers.create({
        memberId: userID,
        conversationId: conversationId.id,
      });
      await xata.db.conversationMembers.create({
        memberId: sellerID,
        conversationId: conversationId.id,
      });

      const messages = await xata.db.messages.create({
        type: "text",
        content: ["Hey I have just ordered your book"], // add title of book here
        image: null,
        senderId: userID,
        conversationId: conversationId.id,
      });

      await xata.db.conversations.update(conversationId.id, {
        lastMessageId: messages.id,
        bookId: bookID,
      });
      await fetch(`https://pagepeddle.co.za/api/emails/chatEmail`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: sellerEmail,
          firstName: sellerName,
          senderFirstName: userName,
          message: "Hey I have just ordered your book",
          type: "text",
        }),
      });
    } else if (existingConversation) {
      const messages = await xata.db.messages.create({
        type: "text",
        content: ["Hey I have just ordered your book"], // add title of book here
        image: null,
        senderId: userID,
        conversationId: existingConversation.id,
      });

      await xata.db.conversations.update(existingConversation.id, {
        lastMessageId: messages.id,
        bookId: bookID,
      });

      await fetch(`https://pagepeddle.co.za/api/emails/chatEmail`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: sellerEmail,
          firstName: sellerName,
          senderFirstName: userName,
          message: "Hey I have just ordered your book",
          type: "text",
        }),
      });
    }
    return {
      success: true,
    };
  }
};
