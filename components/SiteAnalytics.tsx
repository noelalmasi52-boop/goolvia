"use client";

import { Analytics } from "@vercel/analytics/next";

// Vercel Analytics nepoužíva cookies; ak návštevník cookies odmietol, nemeriame vôbec.
export default function SiteAnalytics() {
  return (
    <Analytics
      beforeSend={(event) => {
        try {
          if (localStorage.getItem("cookie_consent") === "declined") return null;
        } catch {}
        return event;
      }}
    />
  );
}
