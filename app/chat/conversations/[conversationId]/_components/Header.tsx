import { Card } from "@/components/ui/card";
import Link from "next/link";
import React from "react";
import { Avatar, AvatarFallback } from "@radix-ui/react-avatar";
import { ChevronLeftCircle, Book, User } from "lucide-react";

type Props = {
  name: string | null | undefined;
  bookID: string | null | undefined;
  sold: boolean | null | undefined;
  owner: boolean | null | undefined;
};

const Header = ({ name, bookID, sold, owner }: Props) => {
  return (
    <Card className="w-full flex rounded-lg items-center p-2 justify-between">
      <div className="flex items-center gap-4">
        <Link href={"/chat/conversations"} className="block lg:hidden">
          <ChevronLeftCircle />
        </Link>
        <Avatar>
          <AvatarFallback>
            <User />
          </AvatarFallback>
        </Avatar>
        <h2 className="font-semibold">{name}</h2>
      </div>
      {sold === false && (
        <div className="ml-auto">
          <Link href={`/search/${bookID}`}>
            <Book color="#22c55e" />
          </Link>
        </div>
      )}
      {sold === true ||
        (sold === false && owner === true && (
          <div className="object-right">
            <Link href={`/uploaded-books/${bookID}`}>
              <Book color="#22c55e" />
            </Link>
          </div>
        ))}
      {sold === true && owner === false && (
        <div className="object-right">
          <Link href={`/ordered-books/${bookID}`}>
            <Book color="#22c55e" />
          </Link>
        </div>
      )}
    </Card>
  );
};

export default Header;
