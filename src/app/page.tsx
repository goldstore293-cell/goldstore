import React, { Suspense } from "react";
import { StorefrontClient } from "@/components/StorefrontClient";

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center text-stone-500 text-sm">
          Loading...
        </div>
      }
    >
      <StorefrontClient />
    </Suspense>
  );
}
