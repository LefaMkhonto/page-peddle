import { getXataClient } from "@/src/xata";
import { Filter } from "lucide-react";
const xata = getXataClient();

export const setWishlist = async (
  wishlistId: string,
  bookId: string,
  wishlister: string
) => {
  try {
    const wishlist = await xata.db.wishlist
      .filter({
        book: bookId,
        wishlister: wishlister,
      })
      .getFirst();

    if (wishlist != null) {
      const remove = await xata.db.wishlist.delete(wishlistId);
      return { fill: false };
    } else {
      const add = await xata.db.wishlist.create({
        book: bookId,
        wishlister: wishlister,
      });
      return { fill: true };
    }

    const books = await Promise.all(
      data.map(async (order) => {
        const book = order.book_id
          ? await xata.db.Book.read(order.book_id.id)
          : null;
        return {
          ...book,
        };
      })
    );
    const validBooks = books.filter((book) => book !== null);
  } catch (error) {
    console.error("Error deleting account:", error);
    return { error: "An error occurred while deleting the account" };
  }
};
