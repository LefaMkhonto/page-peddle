import Image from "next/image";

interface CarousalProps {
  url: string;
  alt: string;
  title: string;
  content: string;
}

export function CarouselCard(props: CarousalProps) {
  return (
    <div className="flex p-4 ring-1 ring-white max-w-[600px] rounded-md space-y-0.5 m-4">
      <div className=" flex flex-col justify-items-center items-center">
        <Image
          src={props.url}
          width={260}
          height={200}
          alt={props.alt}
          className="rounded-md"
        ></Image>
      </div>
      <div>
        <h1 className="text-lg font-black text-white">{props.title}</h1>
        <p className="text-sm text-white">{props.content}</p>
      </div>
    </div>
  );
}
