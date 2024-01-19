"use client";

import { Button } from "../ui/button";
import { Input } from "../ui/input";

import { Search } from "lucide-react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, SubmitHandler } from "react-hook-form";

import { buyBookSchema } from "@/validation/buyBook";

type Input = {
  Isbn: string;
};

async function getStatus(ISBN: string) {
  const res = await fetch("https://openlibrary.org/isbn/" + ISBN + ".json");

  return res;
}
async function getBook(ISBN: string) {
  const res = await fetch("https://openlibrary.org/isbn/" + ISBN + ".json");

  return res.json();
}

export default function BuyBooks() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<Input>({
    defaultValues: {
      Isbn: "",
    },
    resolver: zodResolver(buyBookSchema),
  });

  const onSubmit: SubmitHandler<Input> = async (data) => {
    console.log(data);

    const status = await getStatus(data.Isbn);
    const book = await getBook(data.Isbn);

    if (status.status === 200) {
      console.log(book.title);
    } else {
      console.log(status.status);
    }
  };

  return (
    <div className="flex flex-col items-center w-1/2 max-w-1/2 p-12">
      <h1 className="text-3xl text-justify font-extrabold mb-4">Buy Books</h1>
      <div className="w-[400px]">
        <p className="text-justify pb-4">
          Buy second hand books from other students who are looking to sell
          their books. Meet directly with the other student to complete the
          acquisition of the book.
        </p>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="flex justify-between w-full space-x-3">
            <Input
              placeholder="ISBN"
              id="Isbn"
              disabled={isSubmitting}
              {...register("Isbn")}
            />
            <Button
              type="submit"
              className="rounded-sm bg-green-600 hover:bg-green-400"
              disabled={isSubmitting}
            >
              <Search />
              Search
            </Button>
          </div>
        </form>
        {errors.Isbn?.message && (
          <div className="text-sm text-red-500 mt-4">
            {errors.Isbn?.message}
          </div>
        )}
      </div>
    </div>
  );
}
