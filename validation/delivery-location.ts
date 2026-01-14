import { z } from "zod";

export const deliveryLocationSchema = z.object({
  street: z
    .string()
    .min(5, { message: "Street address must be at least 5 characters" })
    .max(255, { message: "Street address must not exceed 255 characters" })
    .refine(
      (val) => {
        // Check if street starts with a number
        const startsWithNumber = /^\d+/.test(val.trim());
        return startsWithNumber;
      },
      {
        message:
          "Street address must include a house/building number (e.g., 16 Hester Street)",
      }
    ),
  city: z
    .string()
    .min(2, { message: "City must be at least 2 characters" })
    .max(100, { message: "City must not exceed 100 characters" }),
  town: z
    .string()
    .min(2, { message: "Town must be at least 2 characters" })
    .max(100, { message: "Town must not exceed 100 characters" }),
  province: z
    .string()
    .min(2, { message: "Province must be at least 2 characters" })
    .max(100, { message: "Province must not exceed 100 characters" }),
  postalCode: z
    .string()
    .regex(/^[0-9]{4}$/, { message: "Postal code must be 4 digits" }),
});

export type DeliveryLocation = z.infer<typeof deliveryLocationSchema>;

export interface LocationSuggestion {
  display_name: string;
  address: {
    house_number?: string;
    road?: string;
    suburb?: string;
    city?: string;
    town?: string;
    county?: string;
    state?: string;
    province?: string;
    postcode?: string;
  };
  lat: string;
  lon: string;
}

/**
 * Search for location suggestions as user types
 * Returns autocomplete suggestions from OpenStreetMap
 */
export async function searchLocationSuggestions(
  query: string
): Promise<LocationSuggestion[]> {
  try {
    if (query.length < 3) {
      return [];
    }

    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?` +
        `format=json&` +
        `q=${encodeURIComponent(query)}&` +
        `countrycodes=za&` +
        `addressdetails=1&` +
        `limit=5`,
      {
        headers: {
          "User-Agent": "PagePeddle/1.0",
        },
      }
    );

    if (!response.ok) {
      console.error("Failed to fetch location suggestions");
      return [];
    }

    const data = await response.json();
    return data as LocationSuggestion[];
  } catch (error) {
    console.error("Error fetching location suggestions:", error);
    return [];
  }
}

/**
 * Validates selected location
 */
export async function validateLocationWithGoogleMaps(
  street: string,
  city: string,
  postalCode: string,
  town: string,
  province: string
): Promise<{
  valid: boolean;
  error?: string;
  data?: {
    street: string;
    city: string;
    postalCode: string;
    town: string;
    province: string;
    formattedAddress?: string;
  };
}> {
  try {
    const validation = deliveryLocationSchema.safeParse({
      street,
      city,
      postalCode,
      town,
      province,
    });

    if (!validation.success) {
      return {
        valid: false,
        error: validation.error.errors[0]?.message || "Invalid location data",
      };
    }

    return {
      valid: true,
      data: {
        street,
        city,
        postalCode,
        town,
        province,
        formattedAddress: `${street}, ${town}, ${city}, ${province}, ${postalCode}`,
      },
    };
  } catch (error) {
    console.error("Error validating location:", error);
    return {
      valid: false,
      error: "An error occurred while validating the location",
    };
  }
}
