import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "../ui/button";

import { Menu } from "lucide-react";

export default function CustomDropDown() {
  return (
    <div>
      <DropdownMenu>
        <DropdownMenuTrigger className="bg-gray-200 rounded-full flex px-4 py-2">
          <Menu className="justify-self-start mr-2" />
          Menu
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Bought books</DropdownMenuItem>
          <DropdownMenuItem>Books you're selling</DropdownMenuItem>
          <DropdownMenuItem>Notifications </DropdownMenuItem>
          <DropdownMenuItem className="font-bold">Profile</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
