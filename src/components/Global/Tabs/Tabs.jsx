import { useState } from "react";
import { classNames } from "~/utilities/classNames";
import icons from "~/assets/js/icons";

const Tabs = ({ tabs, equalTab = true, activeView, setActiveView, page }) => {
  const [activeTab, setActiveTab] = useState(0);

  const handleTabClick = (index) => {
    setActiveTab(index);
  };

  const handleViewClick = (view) => {
    setActiveView(view);
  };

  return (
    <div className="w-full mx-auto">
      <div className="flex sticky w-full lg:justify-between lg:items-center gap-2">
        {/* Tab Buttons */}
        <div role="tablist" className="flex border-b w-full overflow-x-auto">
          {tabs.map((tab, index) => (
            <button
              key={index}
              type="button"
              role="tab"
              aria-selected={index === activeTab}
              onClick={() => handleTabClick(index)}
              className={classNames(
                index === activeTab
                  ? "border-b-2 border-primary text-primary"
                  : "border-b border-transparent text-gray",
                "px-4 py-2 focus:outline-none text-base font-semibold whitespace-nowrap",
                equalTab && "flex-1"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
        {/* toggle view mode */}

        {page === "events" && (
          <div className="hidden lg:flex items-center gap-x-2 shrink-0">
            <button
              type="button"
              aria-label="List view"
              aria-pressed={activeView === "list"}
              className={classNames(activeView === "list" && "bg-[#f5f5f5]", "p-1.5 rounded-full cursor-pointer")}
              onClick={() => handleViewClick("list")}
            >
              {icons.list}
            </button>
            <button
              type="button"
              aria-label="Grid view"
              aria-pressed={activeView === "grid"}
              className={classNames(activeView === "grid" && "bg-[#f5f5f5]", "p-1.5 rounded-full cursor-pointer")}
              onClick={() => handleViewClick("grid")}
            >
              {icons.grid}
            </button>
          </div>
        )}
      </div>

      {/* Tab Content */}
      <div className="mt-4 px-0.5">{tabs[activeTab].content}</div>
    </div>
  );
};

export default Tabs;
