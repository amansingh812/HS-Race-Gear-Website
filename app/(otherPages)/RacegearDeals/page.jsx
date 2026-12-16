import Footer3 from "@/components/footers/Footer3";
import Header3 from "@/components/headers/Header3";
import Topbar1 from "@/components/headers/Topbar1";

import RacegearDeals from "@/components/hsRaceGear/deals/RacegearDeals";

import "@/public/css/racegear-deals.css";
import React, { Suspense } from "react";
import Link from "next/link";
import Breadcumb from "@/components/common/Breadcumb";

export const metadata = {
  alternates: { canonical: "https://www.hsracegear.com/RacegearDeals" },
  title: "Racing Suit Deals & Bundle Offers — 45% Off SFI Suits",
  description:
    "Save 45% on ready-to-ship SFI-certified Nomex® racing suits from $329, or bundle a custom-measured suit (from $549) with gloves for free shipping.",
  keywords:
    "racing suit sale, race suit discount, cheap racing suits, SFI suit deals, affordable race suits, racing gear sale",
  openGraph: {
    title: "Racing Suit Deals & Bundle Offers — 45% Off SFI Suits",
    description:
      "Save 45% on ready-to-ship SFI-certified Nomex® racing suits from $329, or bundle a custom-measured suit (from $549) with gloves for free shipping.",
    url: "https://www.hsracegear.com/RacegearDeals",
    siteName: "HS Race Gear",
    type: "website",
  },
};

export default function page() {
  return (
    <>
      <Topbar1 />
      <Header3 />
      <Suspense fallback={null}>
        <h1 className="visually-hidden">Racing Gear Deals — Off-the-Rack SFI Suits on Sale</h1>
        <RacegearDeals />
      </Suspense>
      <Footer3 />
    </>
  );
}
