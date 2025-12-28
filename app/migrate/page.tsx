"use client";

import React, { useState, useTransition } from "react";
import { runBookFetch } from "@/actions/textbook-list";
import { runMigrate } from "@/actions/migration";

export default function Page() {
  const [isPending, startTransition] = useTransition();

  const handleRun = () => {
    startTransition(async () => {
      await runMigrate();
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
        {isPending ? "Running…" : "Run migratePicturesAndIds"}
      </button>
    </main>
  );
}
