import React from "react";

const PrivacyPolicy = () => {
  return (
    <div className="max-w-4xl mx-auto p-6 bg-white text-gray-800">
      <h1 className="text-3xl font-bold text-center mb-6">PRIVACY POLICY</h1>
      <p className="text-sm text-gray-500 text-center">
        Last updated August 15, 2025
      </p>

      <p className="mt-6">
        This Privacy Notice for <strong>PagePeddle</strong> (&quot;we&quot;,
        &quot;us&quot;, or &quot;our&quot;), describes how and why we might
        access, collect, store, use, and/or share (&quot;process&quot;) your
        personal information when you use our services (&quot;Services&quot;),
        including when you:
      </p>

      <ul className="list-disc list-inside mt-3">
        <li>
          Visit our website at{" "}
          <a
            href="https://pagepeddle.co.za"
            className="text-blue-500 hover:underline"
          >
            https://pagepeddle.co.za
          </a>
          , or any website of ours that links to this Privacy Notice
        </li>
        <li>
          Use PagePeddle, a platform designed to make trading textbooks between
          students seamless, including transactions facilitated through our
          payment partner, <strong>TradeSafe</strong>.
        </li>
        <li>
          Engage with us in other related ways, including any sales, marketing,
          or events.
        </li>
      </ul>

      <p className="mt-4">
        Questions or concerns? Reading this Privacy Notice will help you
        understand your privacy rights and choices. If you do not agree with our
        policies and practices, please do not use our Services. If you still
        have any questions or concerns, please contact us at{" "}
        <a
          href="mailto:admin@pagepeddle.co.za"
          className="text-blue-500 hover:underline"
        >
          admin@pagepeddle.co.za
        </a>
        .
      </p>

      {/* --- SUMMARY OF KEY POINTS --- */}
      <h2 className="text-2xl font-semibold mt-8">SUMMARY OF KEY POINTS</h2>
      <p className="mt-2">
        This summary provides key points from our Privacy Notice, but you can
        find out more details about any of these topics in the full document
        below.
      </p>

      <h3 className="text-xl font-semibold mt-6">
        What personal information do we process?
      </h3>
      <p className="mt-2">
        When you visit, use, or navigate our Services, we may process personal
        information depending on how you interact with us and the Services, the
        choices you make, and the products and features you use. This includes
        information needed to complete transactions through TradeSafe, such as
        your name, surname, email, and bank account details.
      </p>

      {/* --- WHAT INFORMATION DO WE COLLECT --- */}
      <h2 className="text-2xl font-semibold mt-8">
        1. WHAT INFORMATION DO WE COLLECT?
      </h2>
      <p className="mt-2">
        In Short: We collect personal information that you provide to us.
      </p>
      <p className="mt-2">
        We collect personal information that you voluntarily provide to us when
        you register on the Services, complete a transaction, express an
        interest in obtaining information about our products and Services, or
        otherwise contact us.
      </p>

      <p className="mt-2">
        Personal Information Provided by You. The personal information that we
        collect depends on the context of your interactions with us and the
        Services, the choices you make, and the products and features you use.
        The personal information we collect may include the following:
      </p>
      <ul className="list-disc list-inside mt-3">
        <li>Names and surnames</li>
        <li>Email addresses</li>
        <li>Usernames</li>
        <li>Passwords</li>
        <li>University (&quot;varsity&quot;) information</li>
        <li>Bank account details (for transactions processed via TradeSafe)</li>
        <li>Sensitive Information. We do not process sensitive information.</li>
      </ul>

      {/* --- HOW DO WE PROCESS YOUR INFORMATION --- */}
      <h2 className="text-2xl font-semibold mt-8">
        2. HOW DO WE PROCESS YOUR INFORMATION?
      </h2>
      <p className="mt-2">
        In Short: We process your information to provide, improve, and
        administer our Services, communicate with you, for security and fraud
        prevention, and to comply with law. We may also process your information
        for other purposes with your consent.
      </p>
      <p className="mt-2">
        We process your personal information for a variety of reasons, depending
        on how you interact with our Services, including:
      </p>
      <ul className="list-disc list-inside mt-3">
        <li>
          To facilitate account creation and authentication and otherwise manage
          user accounts.
        </li>
        <li>
          To deliver and facilitate delivery of services to the user, including
          securely processing payments via our payment partner TradeSafe.
        </li>
        <li>To respond to user inquiries and offer support.</li>
        <li>
          To fulfil and manage your orders, payments, returns, and exchanges
          made through the Services.
        </li>
        <li>To enable user-to-user communications.</li>
        <li>To send you marketing and promotional communications.</li>
      </ul>

      {/* --- SHARING YOUR INFORMATION --- */}
      <h2 className="text-2xl font-semibold mt-8">
        3. WHEN AND WITH WHOM DO WE SHARE YOUR PERSONAL INFORMATION?
      </h2>
      <p className="mt-2">
        In Short: We may share information in specific situations described in
        this section and/or with the following categories of third parties.
      </p>
      <p className="mt-2">
        Vendors, Consultants, and Other Third-Party Service Providers. We may
        share your data with third-party vendors, service providers,
        contractors, or agents who perform services for us or on our behalf and
        require access to such information to do that work. This includes{" "}
        <strong>TradeSafe</strong>, our secure payment processing partner, which
        requires your name, surname, email address, and bank account details to
        complete transactions.
      </p>
      <p className="mt-2">
        We have contracts in place with our third parties to help safeguard your
        personal information. They will not use your information for purposes
        other than fulfilling their contractual obligations to us.
      </p>
    </div>
  );
};

export default PrivacyPolicy;
