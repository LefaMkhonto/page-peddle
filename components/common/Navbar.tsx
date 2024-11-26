import Link from "next/link";
import Image from "next/image";
import CustomDropDown from "../custom/CustomDropDown";

export default function Navbar(props: any) {
  return (
    <div className="w-full filter drop-shadow-md">
      <nav className="h-[100px] bg-gray-50 w-full sticky top-0 flex justify-between items-center px-6">
        <span>
          <Link href={"/"}>
            <Image
              src={"/Logo draft.svg"}
              alt="PagePeddle logo"
              width={170}
              height={96.62}
              className="align-middle justify-self-start"
            />
          </Link>
        </span>
        <div className="align-middle justify-self-end ">
          <CustomDropDown session={props.session} />
        </div>
      </nav>
      <div className="h-[1px] w-full bg-black"></div>
    </div>
  );
}
