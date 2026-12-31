import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import useLogout from "../hooks/useLogout";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser } from "@fortawesome/free-solid-svg-icons";

const Navbar = () => {
  const { user } = useAuth();
  const logout = useLogout();
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleMenu = () => setMenuOpen((prev) => !prev);

  return (
    <div className="w-full font-lora px-4 py-3 relative">
      <div className="flex items-center justify-between max-w-[2330px] mx-auto w-full px-6">
        <div className="flex-shrink-0 ">
          <Link to="/" className="text-white font-bold text-4xl">
            HikeUp
          </Link>
        </div>
        <div className="hidden md:flex items-center space-x-4 2xl:text-2xl text-xl flex-shrink-0">
          {user ? (
            <>
              <NavLink
                to="/dashboard"
                className="text-white py-2 px-4 hover:text-gray-300"
              >
                Panel
              </NavLink>
              <button
                onClick={logout}
                className="text-white py-2 px-4 hover:text-gray-300"
              >
                Wyloguj się
              </button>
            </>
          ) : (
            <NavLink
              to="/login"
              className="text-white py-2 px-4 hover:text-gray-300"
            >
              <FontAwesomeIcon icon={faUser} className="mr-2" />
              Zaloguj się
            </NavLink>
          )}
        </div>
        <button
          onClick={toggleMenu}
          className="text-white text-3xl md:hidden ml-4"
          aria-label="Przełącz menu"
        >
          ☰
        </button>
      </div>
      {menuOpen && (
        <div className="md:hidden flex flex-col items-center bg-opacity-95 mt-2 space-y-2 py-4 text-xl">
          {user ? (
            <>
              <NavLink
                to="/dashboard"
                onClick={() => setMenuOpen(false)}
                className="text-white hover:text-gray-300"
              >
                Panel
              </NavLink>
              <button
                onClick={async () => {
                  await logout();
                  setMenuOpen(false);
                }}
                className="text-white hover:text-gray-300"
              >
                Wyloguj się
              </button>
            </>
          ) : (
            <NavLink
              to="/login"
              onClick={() => setMenuOpen(false)}
              className="text-white hover:text-gray-300"
            >
              Zaloguj się
            </NavLink>
          )}
        </div>
      )}
    </div>
  );
};

export default Navbar;
