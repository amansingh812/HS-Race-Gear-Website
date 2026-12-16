import Footer3 from "@/components/footers/Footer3";
import Header3 from "@/components/headers/Header3";
import Topbar1 from "@/components/headers/Topbar1";
import StandardPricing from "@/components/hsRaceGear/pricing/StandardPricing";
import "@/public/css/standard-pricing.css";
import React from "react";

export const metadata = {
  alternates: { canonical: "https://www.hsracegear.com/StandardPricing" },
  title: "How Much Does a Custom Race Suit Cost? From $549",
  description:
    "Custom racing suit pricing for single- and double-layer SFI Nomex® suits, from $549. Unlimited colors, logos and embroidery, plus a free design mockup.",
  keywords:
    "racing suit price, how much does a racing suit cost, custom race suit cost, SFI suit pricing, racing gear prices",
  openGraph: {
    title: "How Much Does a Custom Race Suit Cost? From $549",
    description:
      "Custom racing suit pricing for single- and double-layer SFI Nomex® suits, from $549. Unlimited colors, logos and embroidery, plus a free design mockup.",
    url: "https://www.hsracegear.com/StandardPricing",
    siteName: "HS Race Gear",
    type: "website",
  },
};

export default function page() {
  return (
    <>
      <Topbar1 />
      <Header3 />
      <StandardPricing />
      <Footer3 />
    </>
  );
}
