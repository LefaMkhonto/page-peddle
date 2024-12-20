import Image from "next/image";

interface HowToCardProps {
  url: string;
  alt: string;
  title: string;
  content: string;
  type: "reverse" | "normal";
}

export function HowToCard(props: HowToCardProps) {
  return (
    <div className="flex flex-row items-center p-0 md:p-4 max-w-[500px] rounded-md ">
      {props.type === "normal" && (
        <>
          <div className="flex-shrink-0">
            <Image
              src={props.url}
              width={130}
              height={100}
              alt={props.alt}
              className="rounded-md"
            />
          </div>
          <div className="flex flex-col flex-grow max-w-[300px] overflow-hidden">
            <h1 className="text-lg font-black truncate">{props.title}</h1>
            <p className="text-sm text-gray-600 overflow-hidden text-ellipsis pr-4 mlg:pr-0">
              {props.content}
            </p>
          </div>
        </>
      )}
      {props.type === "reverse" && (
        <>
          <div className="flex flex-col flex-grow max-w-[300px] overflow-hidden text-right">
            <h1 className="text-lg font-black truncate">{props.title}</h1>
            <p className="text-sm text-gray-600 overflow-hidden text-ellipsis pl-4 mlg:pl-4">
              {props.content}
            </p>
          </div>
          <div className="flex-shrink-0">
            <Image
              src={props.url}
              width={130}
              height={100}
              alt={props.alt}
              className="rounded-md"
            />
          </div>
        </>
      )}
    </div>
  );
}
