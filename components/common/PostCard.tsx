import { Button } from "../ui/button";
import { usePathname, useRouter } from "next/navigation";

export function PostCard(props: any) {
  const pathname = usePathname();
  const router = useRouter();
  const handleClick = () => {
    router.push(pathname + "/" + props.postId);
  };
  return (
    <div className="flex flex-col p-4 ring-1 ring-black max-w-[300px] rounded-md">
      <h1 className="text-lg font-black">{props.title}</h1>
      <p className="text-sm ">ISBN-{props.Isbn}</p>
      <p className="text-sm ">{props.school}</p>

      <Button
        className="bg-green-600 hover:bg-green-400 justify-items-start"
        onClick={handleClick}
      >
        <p className="text-base font-black">R{props.price}.00</p>
        <div className="flex flex-row"></div>
      </Button>
    </div>
  );
}
