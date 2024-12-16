import Image from "next/image";

interface HowToCardProps {
  url: string;
  alt: string;
  title: string;
  content: string;
}
export function HowToCard(props: HowToCardProps) {
  return (
    <div className="flex p-4 ring-1 ring-black max-w-[400px] rounded-md space-y-0.5 m-4">
      <div className=" flex justify-items-center items-center">
        <Image
          src={props.url}
          width={130}
          height={100}
          alt={props.alt}
          className="rounded-md"
        ></Image>
      </div>
      <div>
        <h1 className="text-lg font-black">{props.title}</h1>
        <p className="text-sm text-gray-600">{props.content}</p>
      </div>
    </div>
  );
}
