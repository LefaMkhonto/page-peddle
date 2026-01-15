import Navbar from "@/components/common/Navbar";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";

export default async function CookiePolicy() {
  const session = await getServerSession(authConfig);

  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
  const userRes = await fetch(
    `${baseUrl}/api/database/user/getUserByEmail?email=${session?.user?.email}`
  );
  const userData = await userRes.json();
  if (userData.success != true) {
    console.error("Error:", userData.error);
  }
  const dbUser = userData.data;

  return (
    <div>
      <Navbar session={session} admin={dbUser?.admin} userId={dbUser?.id} />
      <section className=" py-12 px-6 md:px-12 lg:px-24">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold  mb-4">About Us</h2>
          <p className="text-lg text-gray-600 leading-relaxed">
            At <span className="font-semibold text-green-600">PagePeddle</span>,
            we believe that textbooks shouldn’t be a financial burden for
            students. That’s why we’ve created a platform that makes it
            <span className="font-medium">
              {" "}
              easier, faster, and more affordable
            </span>{" "}
            for students to{" "}
            <span className="font-medium"> buy, sell, and trade</span> textbooks
            with their peers.
          </p>
        </div>

        <div className="max-w-4xl mx-auto mt-8">
          <ul className="space-y-6 text-gray-700 text-lg">
            <li className="flex items-start">
              <span className="text-green-500 text-xl mr-3">•</span>
              <p>
                <span className="font-semibold">Help students save money</span>{" "}
                by giving them a direct way to access second-hand books at lower
                prices.
              </p>
            </li>
            <li className="flex items-start">
              <span className="text-green-500 text-xl mr-3">•</span>
              <p>
                <span className="font-semibold">Empower students to earn</span>{" "}
                by selling their used textbooks instead of letting them gather
                dust.
              </p>
            </li>
            <li className="flex items-start">
              <span className="text-green-500 text-xl mr-3">•</span>
              <p>
                <span className="font-semibold">Connect students</span> within
                the same degree or university, making it easier to exchange
                books and even build new academic connections.
              </p>
            </li>
          </ul>
        </div>

        <div className="max-w-4xl mx-auto mt-8 text-center">
          <p className="text-lg text-gray-600 leading-relaxed">
            We’re not just a marketplace—we’re a{" "}
            <span className="font-medium"> student-driven community</span> that
            supports{" "}
            <span className="font-medium">
              {" "}
              affordable education, sustainability, and financial independence
            </span>
            . As we grow, we plan to introduce{" "}
            <span className="font-medium"> more features</span> that help
            students access resources easily while keeping things simple and
            secure.
          </p>
          <p className="mt-6 text-lg font-semibold text-gray-800">
            Join us in reshaping how students trade textbooks—because your
            education shouldn’t break the bank!
          </p>
        </div>
      </section>
    </div>
  );
}
