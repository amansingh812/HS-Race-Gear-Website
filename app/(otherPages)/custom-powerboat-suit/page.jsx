import Footer3 from "@/components/footers/Footer3";
import Header3 from "@/components/headers/Header3";
import Topbar1 from "@/components/headers/Topbar1";
import CustomPowerboatSuitPage from "@/components/hsRaceGear/customGear/CustomPowerboatSuitPage";
import "@/public/css/custom-powerboat-suit.css";

import React from "react";

export const metadata = {
  alternates: { canonical: "/custom-powerboat-suit" },
  title:
    "Custom Power Boat Racing Suits | SFI Nomex",
  description:
    "Custom powerboat racing suits in SFI 3.2A/1 and 3.2A/5 certified Nomex®, built to your measurements for offshore and inshore racing, in your team colors and logos.",
  keywords:
    "custom power boat racing suits, SFI certified boat racing suits, Nomex power boat suits, offshore racing suits, marine racing gear, powerboat racing suit, custom boat racing apparel",
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.hsracegear.com" },
    { "@type": "ListItem", "position": 2, "name": "Custom Powerboat Suit", "item": "https://www.hsracegear.com/custom-powerboat-suit" }
  ]
};

export default function page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Topbar1 />
      <Header3 />
      <CustomPowerboatSuitPage />
      <Footer3 />
    </>
  );
}
