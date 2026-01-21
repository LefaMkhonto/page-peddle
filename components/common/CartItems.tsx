"use client";
export const dynamic = "force-dynamic";

import { motion } from "framer-motion";

import React from "react";
import { useTransition, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Link from "next/link";
import {
  ChevronLeftCircle,
  Plus,
  Minus,
  AlertCircle,
  CheckCircle,
  MapPin,
} from "lucide-react";
import { newBookCheckout } from "@/actions/new-book-checkout";
import { updateCartLocation } from "@/actions/update-cart-location";
import { addToCart } from "@/actions/add-to-cart";
import { removeFromCart } from "@/actions/remove-from-cart";
import AlertDialogue from "@/components/common/AlertDialogue";
import CustomAlertDialogNoButton from "@/components/custom/customAlertDialogNoButton";
import NoResults from "./NoResults";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  deliveryLocationSchema,
  validateLocationWithGoogleMaps,
  searchLocationSuggestions,
  LocationSuggestion,
} from "@/validation/delivery-location";
import { calculateNewBookDeliveryFee } from "@/lib/delivery-fee";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

import { FormSuccess } from "../custom/customFormSuccess";
import { FormError } from "../custom/customFormError";

interface cartBookProps {
  userId: string;
}

interface GroupedBook {
  isbn: string;
  bookName: string;
  bookUrl: string;
  price: number;
  quantity: number;
  cartIds: string[];
}

export default function CartBooks({ userId }: cartBookProps) {
  const router = useRouter();
  const [groupedBooks, setGroupedBooks] = useState<GroupedBook[]>([]);
  const [isPending, startTransition] = useTransition();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [locationValidating, setLocationValidating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [locationSuccess, setLocationSuccess] = useState<boolean>(false);
  const [cartLocation, setCartLocation] = useState<{
    street: string;
    city: string;
    postalCode: string;
    town: string;
    province: string;
  } | null>(null);
  const [isEditingLocation, setIsEditingLocation] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const form = useForm<z.infer<typeof deliveryLocationSchema>>({
    resolver: zodResolver(deliveryLocationSchema),
    defaultValues: {
      street: cartLocation?.street || "",
      city: cartLocation?.city || "",
      postalCode: cartLocation?.postalCode || "",
      town: cartLocation?.town || "",
      province: cartLocation?.province || "",
    },
  });

  useEffect(() => {
    async function getBooks() {
      const userRes = await fetch(
        `/api/database/cart/getAllCartBooksByUserId?userId=${userId}`,
      );
      const bookData = await userRes.json();

      if (bookData.success !== true) {
        console.error("Error:", bookData.error);
        return;
      }

      // Get location from first cart item if available
      if (bookData.data.length > 0) {
        const firstItem = bookData.data[0];
        if (
          firstItem.street ||
          firstItem.city ||
          firstItem.postalCode ||
          firstItem.town ||
          firstItem.province
        ) {
          setCartLocation({
            street: firstItem.street || "",
            city: firstItem.city || "",
            postalCode: firstItem.postalCode || "",
            town: firstItem.town || "",
            province: firstItem.province || "",
          });
          form.reset({
            street: firstItem.street || "",
            city: firstItem.city || "",
            postalCode: firstItem.postalCode || "",
            town: firstItem.town || "",
            province: firstItem.province || "",
          });
        }
      }

      // Group books by ISBN
      const grouped = bookData.data.reduce(
        (acc: Record<string, GroupedBook>, book: any) => {
          if (!acc[book.isbn]) {
            acc[book.isbn] = {
              isbn: book.isbn,
              bookName: book.bookName,
              bookUrl: book.bookUrl,
              price: parseFloat(book.price),
              quantity: 0,
              cartIds: [],
            };
          }
          acc[book.isbn].quantity += 1;
          acc[book.isbn].cartIds.push(book.cartId);
          return acc;
        },
        {},
      );

      setGroupedBooks(Object.values(grouped));
      setLoading(false);
    }
    getBooks();
  }, [userId, form]);

  // Debounced search for location suggestions
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.length >= 3) {
        setIsSearching(true);
        console.log("Searching for:", searchQuery);
        const results = await searchLocationSuggestions(searchQuery);
        console.log("Search results:", results);
        setSuggestions(results);
        setShowSuggestions(true);
        setIsSearching(false);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 500); // 500ms debounce

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  // Calculate books subtotal
  const total = groupedBooks.reduce(
    (sum, book) => sum + book.price * book.quantity,
    0,
  );

  // Calculate delivery fee based on number of books
  const numberOfBooks = groupedBooks.reduce(
    (sum, book) => sum + book.quantity,
    0,
  );
  const { deliveryFee: baseDeliveryFee } =
    numberOfBooks > 0
      ? calculateNewBookDeliveryFee(numberOfBooks)
      : { deliveryFee: 0 };
  const transactionFee = 11.5;

  // Calculate payment processing fee (2.5% of preliminary total)
  const preliminaryTotal = total + baseDeliveryFee + transactionFee;
  const paymentProcessingFee = Number((preliminaryTotal * 0.025).toFixed(2));
  const deliveryFee = Number(
    (baseDeliveryFee + paymentProcessingFee).toFixed(2),
  );

  const checkoutTotal = Number(
    (total + deliveryFee + transactionFee).toFixed(2),
  );

  const handleSelectSuggestion = (suggestion: LocationSuggestion) => {
    // Extract street with number if available
    let street = suggestion.address.road || suggestion.address.suburb || "";

    // If we don't have a street, use the first part of display_name
    if (!street) {
      const parts = suggestion.display_name.split(",");
      street = parts[0].trim();
    }

    const city =
      suggestion.address.city ||
      suggestion.address.town ||
      suggestion.address.county ||
      "";
    const postalCode = suggestion.address.postcode || "";
    const town = suggestion.address.town || suggestion.address.suburb || "";
    const province =
      suggestion.address.state || suggestion.address.province || "";

    form.setValue("street", street);
    form.setValue("city", city);
    form.setValue("postalCode", postalCode);
    form.setValue("town", town);
    form.setValue("province", province);

    setSearchQuery("");
    setShowSuggestions(false);
  };

  async function onLocationSubmit(
    values: z.infer<typeof deliveryLocationSchema>,
  ) {
    setLocationValidating(true);
    setLocationError(null);
    setLocationSuccess(false);

    try {
      const result = await validateLocationWithGoogleMaps(
        values.street,
        values.city,
        values.postalCode,
        values.town,
        values.province,
      );

      if (result.valid && result.data) {
        setCartLocation(result.data);
        setLocationSuccess(true);
        setIsEditingLocation(false);
        setLocationError(null);

        // Update location in database for all cart items
        await updateCartLocation(
          userId,
          values.street,
          values.city,
          values.postalCode,
          values.town,
          values.province,
        );

        setTimeout(() => setLocationSuccess(false), 3000);
      } else {
        setLocationError(result.error || "Failed to validate location");
      }
    } catch (error) {
      console.error("Error validating location:", error);
      setLocationError("An error occurred while validating the location");
    } finally {
      setLocationValidating(false);
    }
  }

  async function handleSubmit() {
    if (!cartLocation) {
      setTitle("Delivery location required");
      setDescription(
        "Please provide a valid delivery location before proceeding to checkout.",
      );
      setOpen(true);
      return;
    }

    setOpen(true);
    setLoading(true);

    const cartIds = groupedBooks.flatMap((book) =>
      book.cartIds.slice(0, book.quantity),
    );

    if (userId != undefined) {
      startTransition(async () => {
        newBookCheckout(total, userId, cartIds, cartLocation)
          .then(async (data) => {
            if (data.success === true) {
              setTitle("Redirecting to payment page...");
              setDescription(
                "You will be redirected to the payment page. Please complete the payment to finalize your order.",
              );
              setLoading(false);
              router.push(data.checkoutLink);
            } else {
              setTitle("An error occurred while trying to submit your order");
              setDescription(
                "Please try again later or contact support if the problem persists.",
              );
              setLoading(false);
            }
          })
          .catch((err) => {
            console.error("Checkout error:", err);
            setTitle("An unexpected error occurred");
            setDescription("Please try again later.");
            setLoading(false);
          });
      });
    }
  }

  const updateQuantity = async (isbn: string, newQuantity: number) => {
    const book = groupedBooks.find((b) => b.isbn === isbn);
    if (!book) return;

    const currentQuantity = book.quantity;

    if (newQuantity < currentQuantity) {
      // Remove one item from cart
      const cartIdToRemove = book.cartIds[book.cartIds.length - 1];
      if (cartIdToRemove) {
        const result = await removeFromCart(cartIdToRemove);
        if (result.success) {
          if (newQuantity <= 0) {
            setGroupedBooks(groupedBooks.filter((b) => b.isbn !== isbn));
          } else {
            setGroupedBooks(
              groupedBooks.map((b) =>
                b.isbn === isbn
                  ? {
                      ...b,
                      quantity: newQuantity,
                      cartIds: b.cartIds.slice(0, -1),
                    }
                  : b,
              ),
            );
          }
        }
      }
    } else if (newQuantity > currentQuantity) {
      // Add one item to cart - need to get the book ID first
      const userRes = await fetch(
        `/api/database/cart/getAllCartBooksByUserId?userId=${userId}`,
      );
      const bookData = await userRes.json();

      if (bookData.success) {
        const matchingBook = bookData.data.find((b: any) => b.isbn === isbn);
        if (matchingBook && matchingBook.newBookId) {
          const result = await addToCart(matchingBook.newBookId, userId);
          if (result.success) {
            // Refresh the cart to get the new cartId
            const refreshRes = await fetch(
              `/api/database/cart/getAllCartBooksByUserId?userId=${userId}`,
            );
            const refreshData = await refreshRes.json();

            if (refreshData.success) {
              const grouped = refreshData.data.reduce(
                (acc: Record<string, GroupedBook>, book: any) => {
                  if (!acc[book.isbn]) {
                    acc[book.isbn] = {
                      isbn: book.isbn,
                      bookName: book.bookName,
                      bookUrl: book.bookUrl,
                      price: parseFloat(book.price),
                      quantity: 0,
                      cartIds: [],
                    };
                  }
                  acc[book.isbn].quantity += 1;
                  acc[book.isbn].cartIds.push(book.cartId);
                  return acc;
                },
                {},
              );
              setGroupedBooks(Object.values(grouped));
            }
          }
        }
      }
    }
  };

  return (
    <div className="w-full py-8 sm:py-12 bg-white px-2 sm:px-4">
      <div className="max-w-7xl mx-auto">
        <div className="space-y-8">
          <div className="flex items-center gap-2 sm:gap-4 mb-4 sm:mb-6">
            <Link href="/">
              <div className="flex-shrink-0">
                <ChevronLeftCircle
                  className="w-8 h-8 sm:w-12 sm:h-12"
                  strokeWidth={2}
                  absoluteStrokeWidth={true}
                />
              </div>
            </Link>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-gray-900">
              Shopping Cart
            </h1>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 gap-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
                <span className="text-gray-600 font-medium">
                  Loading your books...
                </span>
              </div>
              <p className="text-gray-500 text-sm">
                Please wait while we retrieve your cart
              </p>
            </div>
          ) : groupedBooks.length === 0 ? (
            <div className="mx-4">
              <NoResults page="cartItems" />
            </div>
          ) : (
            <div className="grid gap-6">
              {groupedBooks.map((book) => (
                <motion.div
                  key={book.isbn}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Card className="p-3 sm:p-6 flex flex-col sm:flex-row gap-3 sm:gap-6 ring-1 ring-black rounded-lg">
                    <img
                      src={book.bookUrl}
                      alt={book.bookName}
                      className="w-20 h-28 sm:w-24 sm:h-32 object-cover rounded mx-auto sm:mx-0"
                    />
                    <div className="flex-1">
                      <h2 className="text-base sm:text-xl font-semibold text-gray-900">
                        {book.bookName}
                      </h2>
                      <p className="text-gray-600 text-xs sm:text-sm mt-1">
                        ISBN: {book.isbn}
                      </p>
                      <p className="text-xl sm:text-2xl font-bold text-gray-900 mt-2 sm:mt-4">
                        R{(book.price * book.quantity).toFixed(2)}
                      </p>
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 mt-2 sm:mt-4">
                        <span className="text-xs sm:text-sm text-gray-600">
                          Unit price: R{book.price.toFixed(2)}
                        </span>
                        <div className="flex items-center gap-1 sm:gap-2 border rounded">
                          <button
                            onClick={() =>
                              updateQuantity(book.isbn, book.quantity - 1)
                            }
                            className="p-1 hover:bg-gray-100"
                          >
                            <Minus className="w-3 h-3 sm:w-4 sm:h-4" />
                          </button>
                          <span className="px-2 sm:px-3 font-semibold text-sm">
                            {book.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateQuantity(book.isbn, book.quantity + 1)
                            }
                            className="p-1 hover:bg-gray-100"
                          >
                            <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
              {/* Delivery Location Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="p-3 sm:p-6 ring-1 ring-black rounded-lg">
                  <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-4">
                    Delivery Location
                  </h2>

                  {cartLocation && !isEditingLocation ? (
                    <div className="space-y-4">
                      <div className="flex items-start gap-2 sm:gap-3 p-2 sm:p-4 bg-green-50 rounded border border-green-200">
                        <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <p className="text-sm sm:text-base font-semibold text-gray-900">
                            {cartLocation.street}
                          </p>
                          <p className="text-xs sm:text-sm text-gray-600">
                            {cartLocation.town}, {cartLocation.city}
                          </p>
                          <p className="text-xs sm:text-sm text-gray-600">
                            {cartLocation.province} {cartLocation.postalCode}
                          </p>
                          {locationSuccess && (
                            <p className="text-sm text-green-600 mt-1">
                              Location validated and saved
                            </p>
                          )}
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setIsEditingLocation(true);
                          form.reset({
                            street: cartLocation.street,
                            city: cartLocation.city,
                            postalCode: cartLocation.postalCode,
                            town: cartLocation.town,
                            province: cartLocation.province,
                          });
                        }}
                      >
                        Update Location
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Autocomplete Search */}
                      <div className="relative w-full">
                        <div className="relative w-full">
                          <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400 pointer-events-none" />
                          <Input
                            placeholder="Search for your address (e.g., 123 Main Street, Johannesburg)..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10 w-full"
                            autoComplete="off"
                          />
                        </div>

                        {showSuggestions && (
                          <div className="absolute top-full left-0 right-0 z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-y-auto">
                            <Command>
                              <CommandList>
                                {suggestions.length > 0 ? (
                                  <CommandGroup>
                                    {suggestions.map((suggestion, idx) => (
                                      <CommandItem
                                        key={idx}
                                        onSelect={() =>
                                          handleSelectSuggestion(suggestion)
                                        }
                                        className="cursor-pointer px-3 py-2 hover:bg-gray-100"
                                      >
                                        <MapPin className="mr-2 h-4 w-4 flex-shrink-0" />
                                        <span className="text-sm break-words">
                                          {suggestion.display_name}
                                        </span>
                                      </CommandItem>
                                    ))}
                                  </CommandGroup>
                                ) : (
                                  !isSearching && (
                                    <div className="p-4 text-center text-sm text-gray-500">
                                      No results found. Please try typing the
                                      exact address or filling in the address
                                      manually below
                                    </div>
                                  )
                                )}
                              </CommandList>
                            </Command>
                          </div>
                        )}

                        {isSearching && (
                          <p className="text-sm text-gray-500 mt-2">
                            Searching...
                          </p>
                        )}
                      </div>

                      <Separator />

                      {/* Manual Entry Form */}
                      <Form {...form}>
                        <form
                          onSubmit={form.handleSubmit(onLocationSubmit)}
                          className="space-y-4"
                        >
                          <FormField
                            control={form.control}
                            name="street"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Street Address</FormLabel>
                                <FormControl>
                                  <Input
                                    placeholder="e.g., 123 Main Street"
                                    {...field}
                                    disabled={locationValidating}
                                  />
                                </FormControl>
                                <FormMessage />
                                <FormError message="Important: Always include your house/building number in the street address (e.g., '16 Hester Street'). This ensures accurate delivery." />
                              </FormItem>
                            )}
                          />
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <FormField
                              control={form.control}
                              name="city"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>City</FormLabel>
                                  <FormControl>
                                    <Input
                                      placeholder="e.g., Johannesburg"
                                      {...field}
                                      disabled={locationValidating}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="town"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Town/Suburb</FormLabel>
                                  <FormControl>
                                    <Input
                                      placeholder="e.g., Sandton"
                                      {...field}
                                      disabled={locationValidating}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <FormField
                              control={form.control}
                              name="province"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Province</FormLabel>
                                  <FormControl>
                                    <Input
                                      placeholder="e.g., Gauteng"
                                      {...field}
                                      disabled={locationValidating}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="postalCode"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Postal Code</FormLabel>
                                  <FormControl>
                                    <Input
                                      placeholder="e.g., 2000"
                                      {...field}
                                      disabled={locationValidating}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          {locationError && (
                            <div className="flex items-start gap-2 sm:gap-3 p-2 sm:p-3 bg-red-50 rounded border border-red-200">
                              <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-red-600 flex-shrink-0 mt-0.5" />
                              <p className="text-xs sm:text-sm text-red-700">
                                {locationError}
                              </p>
                            </div>
                          )}

                          <div className="flex flex-col sm:flex-row gap-2">
                            <Button
                              type="submit"
                              disabled={locationValidating}
                              className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700"
                            >
                              {locationValidating
                                ? "Validating..."
                                : "Validate Location"}
                            </Button>
                            {isEditingLocation && (
                              <Button
                                type="button"
                                variant="outline"
                                className="w-full sm:w-auto"
                                onClick={() => {
                                  setIsEditingLocation(false);
                                  setLocationError(null);
                                }}
                              >
                                Cancel
                              </Button>
                            )}
                          </div>
                        </form>
                      </Form>
                    </div>
                  )}
                </Card>
              </motion.div>
              {/* Price and Checkout Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="p-3 sm:p-6 mt-4 sm:mt-8 ring-1 ring-black rounded-lg">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0 mb-4 sm:mb-6">
                    <Popover>
                      <PopoverTrigger className="underline font-black text-sm sm:text-base">
                        Price breakdown
                      </PopoverTrigger>
                      <PopoverContent className="ring-1 ring-black w-64 sm:w-80">
                        <div className="space-y-2">
                          <h2 className="font-bold text-lg mb-2">
                            Price breakdown
                          </h2>
                          <div className="flex justify-between">
                            <span>Books total</span>
                            <span>R{total.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Delivery fee</span>
                            <span>R{deliveryFee.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Transaction fee (R10 + VAT)</span>
                            <span>R{transactionFee.toFixed(2)}</span>
                          </div>
                          <Separator className="my-2" />
                          <div className="flex justify-between font-bold">
                            <span>Total</span>
                            <span>R{checkoutTotal.toFixed(2)}</span>
                          </div>
                        </div>
                      </PopoverContent>
                    </Popover>
                    <div className="flex items-center gap-2 sm:gap-4">
                      <span className="text-base sm:text-lg font-semibold text-gray-900">
                        Total:
                      </span>
                      <span className="text-2xl sm:text-3xl font-bold text-gray-900">
                        R{checkoutTotal.toFixed(2)}
                      </span>
                    </div>
                  </div>
                  <Button
                    className="w-full bg-green-600 hover:bg-green-400 text-sm sm:text-base font-black text-white py-3"
                    onClick={handleSubmit}
                    disabled={isPending || !cartLocation}
                  >
                    Proceed to Checkout
                  </Button>
                </Card>
              </motion.div>
            </div>
          )}
        </div>
      </div>
      <AlertDialogue open={open} loading={loading}>
        <CustomAlertDialogNoButton title={title} description={description} />
      </AlertDialogue>
    </div>
  );
}
