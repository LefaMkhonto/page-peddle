import Link from "next/link";
import Image from "next/image";
import CustomDropDown from "../custom/CustomDropDown";
import { Mail } from "lucide-react";

export default function Navbar(props: any) {
  return (
    <div className="w-full filter drop-shadow-md">
      <nav className="h-[100px] bg-white w-full sticky top-0 flex justify-between items-center">
        <span className="mx-1 sm:mx-6">
          <Link href={"/"}>
            <Image
              src={"/PPLogo.png"}
              alt="PagePeddle logo"
              width={170}
              height={96.62}
              className="align-middle justify-self-start ml-3"
            />
          </Link>
        </span>
        <div className="flex flex-row align-middle justify-self-end mx-6 items-center space-x-6">
          <Link href={"/chat/conversations"}>
            <Mail color="#22c55e" />
          </Link>
          <CustomDropDown session={props.session} />
        </div>
      </nav>
      <div className="h-[1px] w-full bg-black"></div>
    </div>
  );
}
