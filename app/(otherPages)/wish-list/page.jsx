import Footer3 from "@/components/footers/Footer3";
import Header3 from "@/components/headers/Header3";
import Topbar1 from "@/components/headers/Topbar1";
import Wishlist from "@/components/otherPages/Wishlist";
import Link from "next/link";
import React from "react";
import "@/public/css/cart-checkout.css";
export const metadata = {
  alternates: { canonical: "/wish-list" },
  title: "My Wishlist",
  description: "Your saved racing gear wishlist. Keep track of your favorite SFI certified racing equipment.",
};
export default function page() {
  return (
    <div className="page-light-bg">
      <Topbar1 />
      <Header3 />
      <>
        {/* Breadcrumb */}
        <div className="tf-breadcrumb">
          <div className="container">
            <ul className="breadcrumb-list">
              <li className="item-breadcrumb">
                <Link href={`/`} className="text">
                  Home
                </Link>
              </li>
              <li className="item-breadcrumb dot">
                <span />
              </li>
              <li className="item-breadcrumb">
                <Link href={`/shop`} className="text">
                  Shop
                </Link>
              </li>
              <li className="item-breadcrumb dot">
                <span />
              </li>
              <li className="item-breadcrumb">
                <span className="text">My Wishlist</span>
              </li>
            </ul>
          </div>
        </div>
        {/* /Breadcrumb */}
        {/* Title Page */}
        <section className="s-title-page flat-spacing-2 pt-0">
          <div className="container">
            <h4 className="s-title letter-0 text-center">My Wishlist</h4>
          </div>
        </section>
        {/* /Title Page */}
      </>

      <h1 className="visually-hidden">Your Wish List</h1>
      <Wishlist />
      <Footer3 topBg="#ffffff" />
    </div>
  );
}
