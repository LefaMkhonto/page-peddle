"use client";

import React, { useState, useTransition } from "react";
import { runBookFetch } from "@/actions/textbook-list";

export default function Page() {
  const [isbns] = useState([
    "9781449336257",
    "0596000278",
    "0765304368",
    "0439554934",
    "0451526538",
    "9780061120084",
    "9780140449136",
    "9780307269997",
    "9780261103573",
    "9781982137274",
  ]);

  const [isPending, startTransition] = useTransition();

  const handleRun = () => {
    startTransition(async () => {
      await runBookFetch(isbns);
      console.log("Books processed successfully!");
    });
  };

  return (
    <main
      style={{
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <button
        onClick={handleRun}
        disabled={isPending}
        style={{
          padding: "12px 20px",
          fontSize: 16,
          borderRadius: 6,
          cursor: isPending ? "not-allowed" : "pointer",
        }}
      >
        {isPending ? "Running…" : "Run fetchBooksAndStore"}
      </button>
    </main>
  );
}
