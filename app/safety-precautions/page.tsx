export default function Page() {
  return (
    <div className="max-w-3xl mx-auto p-6 bg-white shadow-lg rounded-lg">
      <h2 className="text-3xl font-bold text-center mb-6">Purchasing Policy</h2>
      <p className="text-gray-700 mb-4">
        At PagePeddle, we aim to create a seamless and secure experience for
        buyers and sellers. By using our platform, you agree to the terms
        outlined in this Purchasing Policy.
      </p>

      <h3 className="text-xl font-semibold mt-4 mb-2 text-gray-900">
        1. Communication
      </h3>
      <p className="text-gray-700 mb-4">
        - All communication between the buyer and the seller should be conducted
        through the platform or any mutually agreed-upon channels (e.g., email).
        <br />- For added security, we recommend using official school email
        addresses when communicating.
      </p>

      <h3 className="text-xl font-semibold mt-4 mb-2 text-gray-900">
        2. Transaction Method
      </h3>
      <p className="text-gray-700 mb-4">
        - All transactions on PagePeddle are securely processed through{" "}
        <strong>TradeSafe</strong>, an escrow payment service that ensures
        payment is only released once the buyer confirms successful delivery.
        <br />- Buyers may request a full refund at any time{" "}
        <strong>before</strong> confirming delivery of the book.
        <br />- It is the buyer’s responsibility to inspect the book and ensure
        it matches the listing description <strong>before</strong> confirming
        delivery.
        <br />- Sellers must upload their banking details on the{" "}
        <a href="/finances" className="text-blue-600 underline">
          /finances
        </a>{" "}
        page in order to receive payment for a completed sale.
        <br />- Refunds (if applicable) will also be processed to the account
        uploaded on the{" "}
        <a href="/finances" className="text-blue-600 underline">
          /finances
        </a>{" "}
        page.
      </p>

      <h3 className="text-xl font-semibold mt-4 mb-2 text-gray-900">
        3. Safety Guidelines
      </h3>
      <p className="text-gray-700 mb-4">
        - We strongly advise meeting in public spaces to ensure both
        parties&lsquo; safety during the transaction.
        <br />- Always exercise caution when arranging meetings or sharing
        personal information.
      </p>

      <h3 className="text-xl font-semibold mt-4 mb-2 text-gray-900">
        4. Transaction Cancellation
      </h3>
      <p className="text-gray-700 mb-4">
        - Either the buyer or the seller may cancel the transaction at any point
        before the book is delivered and payment is made.
      </p>

      <h3 className="text-xl font-semibold mt-4 mb-2 text-gray-900">
        5. Book Availability
      </h3>
      <p className="text-gray-700 mb-4">
        - Books listed as &quot;ordered&quot; will not be available for purchase
        by other buyers until the transaction is canceled or completed.
        <br />- Once a book has been delivered, it will no longer appear in the
        marketplace.
      </p>

      <h3 className="text-xl font-semibold mt-4 mb-2 text-gray-900">
        6. Delivery Completion
      </h3>
      <p className="text-gray-700 mb-4">
        - Upon delivery, the buyer must provide the seller with a unique{" "}
        <strong>delivery code</strong> to confirm the transaction.
        <br />- The delivery code acts as proof of successful delivery and
        concludes the transaction process.
      </p>

      <p className="text-gray-700 mt-6">
        By participating in transactions through PagePeddle, users acknowledge
        their understanding and agreement to these terms. PagePeddle takes no
        responsibility for disputes or issues arising from communication,
        payment, or delivery.
      </p>
    </div>
  );
}
