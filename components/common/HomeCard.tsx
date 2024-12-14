import Image from "next/image";

export function HomeCard(props: any) {
  return (
    <div className="flex flex-col p-4 ring-1 ring-black max-w-[300px] rounded-md space-y-0.5 m-4">
      <div className=" flex flex-col justify-items-center items-center">
        <Image
          src={props.url}
          width={260}
          height={200}
          alt={props.alt}
          className="rounded-full"
        ></Image>
      </div>
      <div>
        <h1 className="text-lg font-black">{props.title}</h1>
        <p className="text-sm ">{props.content}</p>
      </div>
    </div>
  );
}
