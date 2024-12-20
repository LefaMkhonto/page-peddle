import Image from "next/image";

interface CarousalProps {
  url: string;
  alt: string;
  title: string;
  content: string;
}

export function CarouselCard(props: CarousalProps) {
  return (
    <div className="flex p-4 ring-1 ring-white sm:flex-row flex-col md:max-w-[600px] sm:max-w-[500px] max-w-[300px] h-auto sm:h-auto rounded-md m-4 justify-between items-center">
      <div className=" flex flex-col justify-items-center items-center">
        <Image
          src={props.url}
          width={297}
          height={210}
          alt={props.alt}
          className="rounded-md object-cover"
        ></Image>
      </div>
      <div className="md:max-w-[300px] max-w-[200px]">
        <h1 className="text-lg font-black text-white align-middle sm:text-left text-center">
          {props.title}
        </h1>
        <p className="text-sm text-white align-middle sm:text-left text-justify">
          {props.content}
        </p>
      </div>
    </div>
  );
}
