"use client";

/**
 * Package step shared by the race suit, karting suit and power boat order forms:
 * one row per package, grouped by category (suit only / + gloves / + gloves + shoes),
 * with a radio dot and the price. Only packages that exist in
 * lib/customPackagePrices.js can be listed, so every row can be paid for.
 * Continue lives in the page's own bottom navigation.
 */
export default function PackageList({ packages, selected, onSelect, subtitle, currentStep = 1, totalSteps = 4 }) {
  return (
    <div className="step-content">
      <div className="step-header">
        <div className="step-badge">Step {currentStep} of {totalSteps}</div>
        <h2 className="step-title">Choose Your Package</h2>
        {subtitle && <p className="step-subtitle">{subtitle}</p>}
      </div>
      <div className="package-categories">
        {packages.map((cat) => (
          <div key={cat.category}>
            <div className="package-category-title">{cat.category}</div>
            <div className="package-cards">
              {cat.items.map((pkg) => (
                <div
                  key={pkg.id}
                  className={`package-card ${selected?.id === pkg.id ? "selected" : ""}`}
                  onClick={() => onSelect(pkg)}
                  role="radio"
                  aria-checked={selected?.id === pkg.id}
                  tabIndex={0}
                  onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onSelect(pkg))}
                >
                  <div className="package-card-info">
                    <div className="package-radio">
                      <div className="package-radio-dot" />
                    </div>
                    <div
                      className="package-card-name"
                      dangerouslySetInnerHTML={{
                        __html: pkg.name
                          .replace(/(Single|Double|Triple)/g, "<strong>$1</strong>")
                          .replace(/(Gloves|Shoes)/g, "<strong>$1</strong>"),
                      }}
                    />
                  </div>
                  <div className="package-card-price">
                    ${pkg.price}<span>USD</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
