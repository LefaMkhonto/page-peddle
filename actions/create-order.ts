"use server";

import { getXataClient } from "@/src/xata";
import gen from "@codedipper/random-code";
import { getTransaction } from "@/src/graphql/queries/get-transaction";
import { allocationStartDelivery } from "@/src/graphql/mutations/allocation-start-delivery";

const xata = getXataClient();
const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
export const createOrder = async (transactionID: string | null | undefined) => {
  // get transaction details from tradesafe

  const existingOrder = await xata.db.orders
    .filter({
      tradesafe_transaction_token: transactionID,
    })
    .getFirst();
  if (existingOrder) {
    return { error: "Order already exists for this transaction." };
  }

  let TransactionResults;
  try {
    if (!transactionID) {
      throw new Error("transactionID is required and must be a string.");
    }
    TransactionResults = (await getTransaction({ id: transactionID })) as {
      transaction: {
        id: string;
        parties: Array<any>;
        title: string;
        description: string;
        allocations: Array<any>;
      };
    };
    console.log("Transaction details", TransactionResults);
  } catch (error) {
    console.error("Error creating transaction:", error);
    return { error: "Error getting the transaction details" };
  }

  // get the buyer and seller ids from the transaction details
  const parties = TransactionResults?.transaction?.parties ?? [];
  const buyer = parties.find((party: any) => party.role === "BUYER");
  const seller = parties.find((party: any) => party.role === "SELLER");

  console.log("Buyer and Seller details", buyer, seller);

  const buyerTransactionId = buyer?.details.tokenId;
  const sellerTransactionId = seller?.details.tokenId;

  console.log("Buyer and Seller IDs", buyerTransactionId, sellerTransactionId);

  const user = await xata.db.nextauth_users
    .filter({ tradesafe_token: buyerTransactionId })
    .getFirst();

  const sellerUser = await xata.db.nextauth_users
    .filter({ tradesafe_token: sellerTransactionId })
    .getFirst();

  console.log("User details", user, sellerUser);

  const userId = user?.id;
  const sellerId = sellerUser?.id;

  // get the book from the database
  const book = await xata.db.Book.filter({
    user_id: sellerId,
    name: TransactionResults?.transaction?.title,
    description: TransactionResults?.transaction?.description,
  }).getFirst();

  console.log("Book details", book);

  if (!book) {
    throw new Error(
      "Book not found for the given seller and transaction details."
    );
  }

  //generate a random order number
  let date = new Date();
  date.setDate(date.getDate() + 7);

  const OrderNumber = gen();
  // ensure the user didnt order their own book
  const books = await xata.db.Book.filter({
    user_id: userId,
    id: book.id,
  }).getMany();

  if (books.length != 0) {
    return { submittedBooks: true };
  } else {
    const bookPrice = book ? book.price : 0;
    const imageSrc = book?.picture && book.picture[0]?.url;

    // get user and seller details
    const user = userId && (await xata.db.nextauth_users.read(userId));
    const seller = sellerId && (await xata.db.nextauth_users.read(sellerId));
    const total = TransactionResults?.transaction?.allocations[0].value;
    const agentFee = total && bookPrice ? total - bookPrice : 0;

    if (!user || !seller || agentFee < 0) {
      throw new Error("User or seller not found, or invalid agent fee.");
    }

    // get the school from the database
    const schoolId = book?.school_id?.id;
    const schoolData = schoolId ? await xata.db.Schools.read(schoolId) : null;

    // create the order in the database
    const createOrder = xata.db.orders.create({
      user_id: userId,
      book_id: book.id,
      orderNumber: OrderNumber,
      cancelDate: date,
      tradesafe_transaction_token: transactionID,
    });

    // start the delivery for the allocation in tradesafe
    let allocationStartDeliveryResult;
    try {
      allocationStartDeliveryResult = await allocationStartDelivery({
        id: TransactionResults?.transaction?.allocations[0].id,
      });
      console.log("Delivery started:", allocationStartDeliveryResult);
    } catch (error) {
      console.error("Error starting delivery:", error);
      return { error: "Error starting the delivery of the transaction" };
    }
    // send out emails to the buyer and seller
    await fetch(`https://pagepeddle.co.za/api/emails/orderBook`, {
      method: "POST",
      body: JSON.stringify({
        buyerName: user.name,
        orderNumber: OrderNumber,
        imagesrc: imageSrc,
        email: user.email,
        Isbn: book.isbn,
        school: schoolData?.label,
        sellerName: seller.name,
        sellerEmail: seller.email,
        title: book.name,
        bookID: book.id,
      }),
    });
    await fetch(`https://pagepeddle.co.za/api/emails/orderedBook`, {
      method: "POST",
      body: JSON.stringify({
        buyerName: user.name, //use name of the seller
        buyerEmail: user.email, //use email of the seller
        imagesrc: imageSrc,
        email: seller.email,
        Isbn: book.isbn,
        school: schoolData?.label,
        merchantName: seller.name,
        title: book.name,
        bookID: book.id,
      }),
    });

    const update = xata.db.Book.update(book.id, {
      sold: true,
    });

    const wishlistItems = await xata.db.wishlist
      .filter({
        book: book.id,
      })
      .getMany();

    const wishlistIDs = wishlistItems.map(
      (wishlist: { id: string }) => wishlist.id
    );
    await xata.db.wishlist.delete(wishlistIDs);

    //create conversation and send message to the seller
    const friend1 = await xata.db.friends
      .filter({
        user1: userId,
        user2: sellerId,
      })
      .getFirst();

    const friend2 = await xata.db.friends
      .filter({
        user1: sellerId,
        user2: userId,
      })
      .getFirst();
    let conversationId: string | null = null;
    if (friend1 && friend1.conversationId) {
      conversationId = friend1.conversationId.id;
    } else if (friend2 && friend2.conversationId) {
      conversationId = friend2.conversationId.id;
    } else {
      conversationId = null;
    }

    const existingConversation = conversationId
      ? await xata.db.conversations.read(conversationId)
      : null;

    if (!existingConversation) {
      const conversationId = await xata.db.conversations.create({});

      await xata.db.friends.create({
        user1: userId,
        user2: sellerId,
        conversationId: conversationId.id,
      });

      await xata.db.conversationMembers.create({
        memberId: userId,
        conversationId: conversationId.id,
      });
      await xata.db.conversationMembers.create({
        memberId: sellerId,
        conversationId: conversationId.id,
      });

      const messages = await xata.db.messages.create({
        type: "text",
        content: ["Hey I have just ordered your book"], // add title of book here
        image: null,
        senderId: userId,
        conversationId: conversationId.id,
      });

      await xata.db.conversations.update(conversationId.id, {
        lastMessageId: messages.id,
        bookId: book.id,
      });
      await fetch(`https://pagepeddle.co.za/api/emails/chatEmail`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: seller.email,
          firstName: seller.name,
          senderFirstName: user.name,
          message: "Hey I have just ordered your book",
          type: "text",
        }),
      });
    } else if (existingConversation) {
      const messages = await xata.db.messages.create({
        type: "text",
        content: ["Hey I have just ordered your book"], // add title of book here
        image: null,
        senderId: userId,
        conversationId: existingConversation.id,
      });

      await xata.db.conversations.update(existingConversation.id, {
        lastMessageId: messages.id,
        bookId: book.id,
      });

      await fetch(`https://pagepeddle.co.za/api/emails/chatEmail`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: seller.email,
          firstName: seller.name,
          senderFirstName: user.name,
          message: "Hey I have just ordered your book",
          type: "text",
        }),
      });
    }
    // Create the transaction for the tradesafe application upon the completion of the transaction.

    return {
      success: true,
      // returns the payment link to get the client side and the person can pay
    };
  }
};
