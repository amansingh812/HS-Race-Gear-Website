import Link from "next/link";
import React from "react";

export default function Breadcumb({
  pageName = "Addresses",
  pageTitle = "My Orders",
  headingTag = "h4", // pass "h1" on pages with no other H1
}) {
  const Heading = headingTag;
  return (
    <section className="tf-page-title">
      <div className="container">
        <div className="box-title text-center">
          <Heading className="title">{pageTitle}</Heading>
          <div className="breadcrumb-list">
            <Link className="breadcrumb-item" href={`/`}>
              Home
            </Link>
            <div className="breadcrumb-item dot">
              <span />
            </div>
            <div className="breadcrumb-item current">{pageName}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
