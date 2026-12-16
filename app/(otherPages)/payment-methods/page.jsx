import Footer3 from "@/components/footers/Footer3";
import Header3 from "@/components/headers/Header3";
import Topbar1 from "@/components/headers/Topbar1";
import PaymentMethods from "@/components/hsRaceGear/legal/PaymentMethods";
import "@/public/css/contact-us.css";
import "@/public/css/hs-doc-theme.css";
import React from "react";

export const metadata = {
  alternates: { canonical: "/payment-methods" },
  title: "Ordering & Payment",
  description:
    "How ordering works: place your order online with no card details, get a confirmation email, then we confirm sizing and arrange card, PayPal or bank payment.",
};

export default function PaymentMethodsPage() {
  return (
    <>
      <Topbar1 />
      <Header3 />
      <PaymentMethods />
      <Footer3 />
    </>
  );
}
