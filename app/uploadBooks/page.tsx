import Navbar from "@/components/common/Navbar";
import SellBooksForm from "@/components/forms/SellBooksForm";

export default function uploadBook() {
  return (
    <div className="flex flex-col justify-center items-center bg-gray-50">
      <Navbar />
      <h1 className="text-xl font-bold py-6">
        Please complete the form below.
      </h1>
      <SellBooksForm />
    </div>
  );
}
