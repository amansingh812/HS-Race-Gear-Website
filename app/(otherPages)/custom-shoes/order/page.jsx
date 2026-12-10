import Footer3 from "@/components/footers/Footer3";
import Header3 from "@/components/headers/Header3";
import Topbar1 from "@/components/headers/Topbar1";
import ShoesOrderPage from "@/components/hsRaceGear/customGear/ShoesOrderPage";
import "@/public/css/custom-order.css";

import React from "react";

export const metadata = {
  title: "Custom SFI Racing Shoes Order Form",
  description: "Build your custom racing shoes order. Select your design, choose your size and colors, and get a professional mockup within 24 hours.",
  keywords: "custom racing shoes order, SFI certified shoes, custom motorsport shoes, racing footwear",
};

export default function page() {
  return (
    <>
      <Topbar1 />
      <Header3 />
      <h1 className="visually-hidden">Custom SFI Racing Shoes Order Form</h1>
      <ShoesOrderPage />
      <Footer3 />
    </>
  );
}
