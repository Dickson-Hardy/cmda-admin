import { useEffect } from "react";
import icons from "~/assets/js/icons";
import { classNames } from "~/utilities/classNames";

const Drawer = ({ active, children, setActive, containerClassName, side = "right" }) => {
  useEffect(() => {
    if (!active) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setActive(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [active, setActive]);

  return (
    <div
      role="dialog"
      aria-modal={active || undefined}
      aria-hidden={!active}
      className={classNames(
        "fixed w-screen min-h-screen bg-[#00000052] flex justify-center items-center overflow-x-hidden overflow-y-auto inset-0 transition-opacity duration-300 lg:hidden",
        active ? "opacity-100 z-50 pointer-events-auto" : "opacity-0 -z-10 pointer-events-none",
        containerClassName
      )}
    >
      <div
        className={classNames(
          "w-full bg-white absolute top-0 transition-all duration-300",
          side === "right" ? (active ? "left-0" : "left-full") : active ? "right-0" : "right-full"
        )}
      >
        {children}
        <button
          type="button"
          aria-label="Close drawer"
          className="text-white bg-primary p-2 flex justify-center items-center absolute top-3 right-5 cursor-pointer rounded-full"
          onClick={() => setActive(false)}
        >
          {icons.close}
        </button>
      </div>
    </div>
  );
};

export default Drawer;
