"use client";

import { Button } from "@/components/ui/button";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import * as React from "react";
import { useState, useEffect, useRef, useTransition } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import AlertDialogue from "@/components/common/AlertDialogue";
import CustomeAlertDialogContent from "@/components/custom/CustomAlertDialogContent";
import { FormError } from "../custom/customFormError";
import { FormSuccess } from "../custom/customFormSuccess";
import { FormBookError } from "../custom/CustomBookError";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import Cropper from "react-cropper";
import "cropperjs/dist/cropper.css";

import { cn } from "@/lib/utils";
import { Info } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { uploadBookSchema } from "@/validation/uploadBooks";
import { z } from "zod";
import Image from "next/image";
import { sellBookSubmit } from "@/actions/sellbook-submit";

// const imageToBase64 = require("image-to-base64");

interface SellBooksFormProps {
  userId: string;
}

export default function SellBooksForm(props: SellBooksFormProps) {
  const conditions = [
    { value: "excellent", label: "Excellent" },
    { value: "average", label: "Average" },
    { value: "acceptable", label: "Acceptable" },
  ];
  const [error, setError] = useState<string | undefined>("");
  const [bookError, setBookError] = useState<string | undefined>("");
  const [success, setSuccess] = useState<string | undefined>("");
  const [schools, setSchools] = useState<any>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [book, setBook] = useState<any>([]);
  const [databaseBook, setDatabaseBook] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [croppedImage, setCroppedImage] = useState<string | null>(null);
  const [uploadedImage, setUploadedImage] = useState(false);
  const cropperRef = useRef<HTMLImageElement>(null);

  const form = useForm<z.infer<typeof uploadBookSchema>>({
    defaultValues: {
      Isbn: "",
      School: "",
      Price: "",
      Image1: "",
      Condition: "",
    },
    mode: "onChange",
    resolver: zodResolver(uploadBookSchema),
  });
  const fileRef = form.register("Image1", { required: true });

  useEffect(() => {
    async function fetchData() {
      try {
        const schoolsRes = await fetch(
          `/api/database/school/getSchoolsValueLabel`
        );
        const schoolsData = await schoolsRes.json();
        if (schoolsData.success != true) {
          console.error("Error:", schoolsData.error);
        }
        const schools = schoolsData.data;
        setSchools(schools);
      } catch (error) {
        console.error("Error fetching records:", error);
      }
    }
    fetchData();
  }, []);

  // image management of the image uploaded
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      setSelectedFile(file);
    }
  };

  const handleCrop = () => {
    const cropper = cropperRef.current?.cropper;
    if (cropper) {
      const croppedCanvas = cropper.getCroppedCanvas({
        width: 500, // Set desired width for the cropped image
        height: 500, // Set desired height for the cropped image
      });
      setCroppedImage(croppedCanvas.toDataURL()); // Converts the cropped image to Base64
      setUploadedImage(true);
    }
  };

  async function onSubmit(values: z.infer<typeof uploadBookSchema>) {
    setError("");
    setSuccess("");
    startTransition(() => {
      // Create a new object excluding Image1 from values
      const { Image1, ...submitValues } = values;

      sellBookSubmit(
        submitValues,
        props.userId,
        uploadedImage,
        croppedImage,
        conditions
      ).then(async (data: any) => {
        if (data) {
          if (data.error === "error ISBN") {
            form.setError("Isbn", {
              type: "manual",
              message: "Book not found. Please check the ISBN and try again.",
            });
            setBookError(
              "If you typed in your correnctly. Upload the ISBN to our database"
            );
            window.scrollTo({ top: 0, behavior: "smooth" });
          } else if (data.error === "error image") {
            form.setError("Image1", {
              type: "manual",
              message: "Please crop the image to fit the required 1:1",
            });
            window.scrollTo({ top: 0, behavior: "smooth" });
          } else if (
            data.error === "You cannot upload a book you've already uploaded."
          ) {
            setError(data.error);
          } else if (data.success) {
            setOpen(true);
            setSuccess(data.success);
            setLoading(false);
          } else {
            setOpen(false);
            setError(data.error);
          }
        }
        setLoading(false);
      });
    });
  }

  return (
    <Form {...form}>
      <div className="flex flex-col justify-center items-center rounded-xl p-4 md:p-6 mx-6 md:mx-12 ring-1 ring-black max-w-[800px] justify-items-center">
        <FormSuccess
          message={
            "Please ensure your banking details are in order to recieve payment upon the selling of your book in finances"
          }
        />
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-2">
          <div className="w-full">
            <FormField
              control={form.control}
              name="Isbn"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>ISBN</FormLabel>
                  <FormControl>
                    <div className="flex space-x-2">
                      {" "}
                      <Input placeholder="ISBN" {...field} />
                      <Popover>
                        <PopoverTrigger>
                          <Info color="#22c55e" />
                        </PopoverTrigger>
                        <PopoverContent className="ring-1 ring-black m-4">
                          <div className="space-y-2">
                            <h2 className="font-bold">Book not found error</h2>
                            <div className="py-2">
                              <p className="text-xs text-gray-700">
                                If you have typed in the correct ISBN and you
                                still get an error; please email us at{" "}
                                <a
                                  href="mailto:admin@pagepeddle.co.za"
                                  className="hover:underline"
                                >
                                  admin@pagepeddle.co.za
                                </a>{" "}
                                with the ISBN number and the title of the book
                                you want to upload.
                              </p>
                            </div>
                          </div>
                        </PopoverContent>
                      </Popover>
                    </div>
                  </FormControl>
                  <FormDescription>
                    Type in the 13 or 10 digit ISBN number found at the back of
                    the book. No spaces or dashes.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormBookError message={bookError} />
          </div>
          <div className="w-full">
            <FormField
              control={form.control}
              name="School"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Varsity</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          role="combobox"
                          className={cn(
                            "w-full justify-between",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value
                            ? schools.find(
                                (school: any) => school.value === field.value
                              )?.label
                            : "Select school..."}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="max-w-[300px] carousal:max-w-[400px] sm:max-w-[500px] p-0">
                      <Command>
                        <CommandInput placeholder="Search school..." />
                        <CommandEmpty>No school found.</CommandEmpty>
                        <ScrollArea className="h-72 rounded-md">
                          <CommandGroup>
                            {schools.map((school: any) => (
                              <CommandItem
                                value={school.label}
                                key={school.value}
                                onSelect={() => {
                                  form.setValue("School", school.value);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    field.value === school.value
                                      ? "opacity-100"
                                      : "opacity-0"
                                  )}
                                />
                                {school.label}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </ScrollArea>
                      </Command>
                    </PopoverContent>
                  </Popover>
                  <FormDescription>
                    Select the tertiary institution that you are currently
                    attending.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="w-full">
            <FormField
              control={form.control}
              name="Condition"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Condition</FormLabel>
                  <FormControl>
                    <div className="flex space-x-2">
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue
                            placeholder="Select Condition"
                            {...field}
                          />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="excellent">Excellent</SelectItem>
                          <SelectItem value="average">Average</SelectItem>
                          <SelectItem value="acceptable">Acceptable</SelectItem>
                        </SelectContent>
                      </Select>
                      <Popover>
                        <PopoverTrigger>
                          <Info color="#22c55e" />
                        </PopoverTrigger>
                        <PopoverContent className="ring-1 ring-black m-4">
                          <div className="space-y-2">
                            <h2 className="font-bold">Book Condition Guide</h2>
                            <div className="py-2">
                              <h3 className="font-md text-sm">Excellent</h3>
                              <p className="text-xs text-gray-700">
                                Practically fresh off the bookstore shelf! No
                                tears, no missing pages, and not a single
                                scribble or highlighter mark. It’s the unicorn
                                of used books.
                              </p>
                            </div>
                            <div>
                              <h3 className="font-md text-sm"> Average</h3>
                              <p className="text-xs text-gray-700">
                                Been through a few study sessions, but still
                                holding strong! No major tears or missing pages,
                                and just a sprinkle of notes or highlights here
                                and there. Ready for another round of learning.
                              </p>
                            </div>
                            <div>
                              <h3 className="font-md text-sm">Acceptable</h3>
                              <p className="text-xs text-gray-700">
                                This book has seen some things—notes,
                                highlights, and maybe a few coffee stains—but
                                all the pages are there and readable. It’s
                                well-loved and ready to share its wisdom with
                                you.
                              </p>
                            </div>
                          </div>
                        </PopoverContent>
                      </Popover>
                    </div>
                  </FormControl>
                  <FormDescription>
                    Select the option that best describes the current condition
                    of your book.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="w-full">
            <FormField
              control={form.control}
              name="Price"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Price</FormLabel>
                  <FormControl>
                    <div className=" flex space-x-2 items-center">
                      {" "}
                      <h1 className="text-bold text-md">R</h1>
                      <Input placeholder="Price" {...field} />{" "}
                      <Popover>
                        <PopoverTrigger>
                          <Info color="#22c55e" />
                        </PopoverTrigger>
                        <PopoverContent className="ring-1 ring-black m-4">
                          <div className="space-y-2">
                            <h2 className="font-bold">Pricing guide</h2>
                            <div className="py-2">
                              <h3 className="font-md text-sm">Excellent</h3>
                              <p className="text-xs text-gray-700">
                                Charge 80%–90% of the original price.
                              </p>
                            </div>
                            <div>
                              <h3 className="font-md text-sm"> Average</h3>
                              <p className="text-xs text-gray-700">
                                Charge 50%–70% of the original price.
                              </p>
                            </div>
                            <div>
                              <h3 className="font-md text-sm">Acceptable</h3>
                              <p className="text-xs text-gray-700">
                                Charge 30%–40% of the original price.
                              </p>
                            </div>
                          </div>
                        </PopoverContent>
                      </Popover>
                    </div>
                  </FormControl>
                  <FormDescription>
                    Type in the amount you wish to charge for your book.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="w-full">
            <FormField
              control={form.control}
              name="Image1"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Upload Front Cover of Book</FormLabel>
                  <FormControl>
                    <Input
                      type="file"
                      {...fileRef}
                      accept="image/*"
                      onChange={handleFileChange}
                    />
                  </FormControl>
                  <FormDescription>
                    Upload an image of the book&apos;s front cover. You can crop
                    it to fit a square ratio (1:1).
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          {/* Image Cropper Section */}
          {selectedFile && (
            <div className="w-full mt-4 justify-center">
              <h3 className="text-lg font-bold">Crop Your Image</h3>
              <Cropper
                src={URL.createObjectURL(selectedFile)}
                style={{ height: 400, width: "100%" }}
                // Ensure the cropper maintains a 1:1 aspect ratio
                aspectRatio={1}
                viewMode={1}
                guides={true}
                background={false}
                responsive={true}
                autoCropArea={1}
                checkOrientation={false}
                ref={cropperRef}
              />
              <Button
                type="button"
                className="mt-4 bg-green-600 hover:bg-green-400 w-full"
                onClick={handleCrop}
              >
                Crop Image
              </Button>
            </div>
          )}

          {/* Preview Cropped Image */}
          {croppedImage && (
            <div className="w-full mt-4">
              <h3 className="text-lg font-bold">Preview Cropped Image</h3>
              <Image
                src={croppedImage}
                alt="Cropped Preview"
                className="rounded border p-2 justify-self-center items-center"
                width={400}
                height={400}
              />
            </div>
          )}
          <FormError message={error} />
          <FormSuccess message={success} />
          <Button
            className="bg-green-600 hover:bg-green-400 w-full font-bold"
            type="submit"
            disabled={isPending}
          >
            Submit
          </Button>
        </form>
        <AlertDialogue open={open} loading={loading}>
          <CustomeAlertDialogContent
            title="Thank you for submitting your book"
            description="We will keep you updated on any potential buyers at your school."
          />
        </AlertDialogue>
      </div>
    </Form>
  );
}
