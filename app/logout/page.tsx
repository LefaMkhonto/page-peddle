"use client";

import { useEffect } from "react";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function Logout() {
  const router = useRouter();

  useEffect(() => {
    // Perform the client-side sign-out
    signOut({ redirect: false }).then(() => {
      // Redirect after sign-out
      router.push("/login");
    });
  }, [router]);

  return <div>Logging out...</div>;
}
