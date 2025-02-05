import Image from "next/image";

export default function NotFound() {
  return (
    <div className=" flex flex-col items-center justify-center h-screen w-full text-center space-y-5">
      <h1 className="text-3xl font-bold">Not Found</h1>
      <p>Looks like this page doesn&apos;t exist</p>
      <div className="flex justify-center items-center">
        <Image
          src={"/CantFind.svg"}
          alt="microscope with question mark in the middle"
          width={230}
          height={96.62}
          className="align-middle justify-self-start"
        />
      </div>
    </div>
  );
}
