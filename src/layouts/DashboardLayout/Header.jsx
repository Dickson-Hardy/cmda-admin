import { useDispatch, useSelector } from "react-redux";
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import icons from "~/assets/js/icons";
import Dropdown from "~/components/Global/Dropdown/DropDown";
import ConfirmationModal from "~/components/Global/ConfirmationModal/ConfirmationModal";
import Logo from "~/components/Global/Logo/Logo";
import { logout, setUser } from "~/redux/features/auth/authSlice";
import { clearTokens } from "~/redux/features/auth/tokenSlice";
import { classNames } from "~/utilities/classNames";

const Header = ({ onToggleSidebar, unreadMessagesCount }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [logoutOpen, setLogoutOpen] = useState(false);

  const handleLogout = () => {
    dispatch(clearTokens());
    dispatch(setUser(null));
    dispatch(logout());
    navigate("/login", { replace: true });
  };

  return (
    <header className="bg-white fixed top-0 inset-x-0 z-50 gap-4 border-b">
      <nav className="h-20 w-full flex items-center gap-3 px-4 py-3 sm:gap-4 sm:px-6">
        {/* Sidebar Toggle Button */}
        <button
          className="text-primary text-2xl hover:bg-onPrimary rounded-md transition-all p-1 focus-visible:ring-2 focus-visible:ring-primary/40"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation"
        >
          {icons.menu}
        </button>
        {/* Logo (shown on mobile/tablet; desktop uses Sidebar logo) */}
        <Logo className="w-auto max-w-[140px] h-10 sm:h-12 object-contain lg:hidden" />

        <div className="flex-1" />
        {/* Message Icon */}
        <button
          type="button"
          aria-label="Messages"
          className="relative inline-flex items-center p-1.5 text-xl font-medium text-center text-primary rounded-lg hover:bg-onPrimary focus-visible:ring-2 focus-visible:ring-primary/40"
          onClick={() => navigate("/messaging")}
        >
          {icons.message}
          {unreadMessagesCount ? (
            <span className="absolute inline-flex items-center justify-center w-6 h-6 text-[10px] font-bold text-white bg-primary border-2 border-white rounded-full -top-2 -end-2">
              {unreadMessagesCount}
            </span>
          ) : null}
        </button>
        {/* Avatar Dropdown */}
        <Dropdown
          toggleElement={
            <button
              type="button"
              aria-label="Account menu"
              className="inline-flex items-center gap-2 hover:bg-onPrimary transition rounded-lg"
            >
              <span className="size-12 bg-onPrimary rounded-full inline-flex items-center justify-center text-3xl text-primary">
                {icons.person}
              </span>
            </button>
          }
        >
          <ul className="w-56 rounded-2xl text-sm pt-2 pb-2 bg-white shadow-lg border border-gray/20">
            <li className="py-2 px-4 truncate">
              <p className="font-semibold truncate">{user?.fullName || "No Name"}</p>
              <p className="text-xs text-gray truncate">{user?.role || "Admin"}</p>
            </li>
            <li>
              <NavLink
                to="/others/profile"
                className={({ isActive }) =>
                  classNames(
                    "flex items-center gap-3 px-5 py-2 cursor-pointer border-t  font-medium transition-all",
                    isActive ? "bg-onPrimary text-primary" : "bg-transparent text-ink hover:bg-onPrimary"
                  )
                }
              >
                <span className="text-lg">{icons.settings}</span> My Profile
              </NavLink>
            </li>
            <li>
              <button
                type="button"
                className="flex gap-3 items-center text-ink cursor-pointer border-t px-5 py-2 hover:bg-onPrimary transition-all"
                onClick={() => setLogoutOpen(true)}
              >
                <span className="text-lg">{icons.logout}</span> Logout
              </button>
            </li>
          </ul>
        </Dropdown>
      </nav>

      <ConfirmationModal
        isOpen={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        icon={icons.logout}
        title="Log out?"
        subtitle="You will need to sign in again to access the admin dashboard."
        mainAction={handleLogout}
        mainActionText="Yes, log out"
        subActionText="Cancel"
      />
    </header>
  );
};

export default Header;
