import { Button } from "../ui/button";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";

export function PostCard(props: any) {
  const pathname = usePathname();
  const router = useRouter();
  const handleClick = () => {
    router.push(pathname + "/" + props.postId);
  };
  return (
    <div className="flex flex-col p-4 ring-1 ring-black max-w-[300px] rounded-md">
      <div className=" flex flex-col justify-items-center items-center">
        <Image
          src={props.url}
          width={260}
          height={200}
          alt="Book display picture"
          className="rounded-md"
        ></Image>
      </div>
      <h1 className="text-lg font-black">{props.title}</h1>
      <p className="text-sm ">ISBN-{props.Isbn}</p>
      <p className="text-sm ">{props.school}</p>

      <Button
        className="bg-green-600 hover:bg-green-400 justify-items-start"
        onClick={handleClick}
      >
        <p className="text-base font-black">R{props.price}.00</p>
      </Button>
    </div>
  );
}
