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
      const orders = await xata.db.Book.filter({
        user_id: user.id,
      }).getMany();

      // Extract book IDs to delete them
      if (books) {
        const bookIds = books.map((book: any) => book.id);
        await xata.db.Book.delete(bookIds);
      }

      // Extract book IDs to delete them
      if (orders) {
        const orderIds = orders.map((order) => order.id);
        await xata.db.orders.delete(orderIds);
      }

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
