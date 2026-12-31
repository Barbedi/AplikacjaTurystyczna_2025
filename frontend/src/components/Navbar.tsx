import { LayoutDashboard, LogOut, MountainSnow, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import useAuth from "@/hooks/useAuth";
import useLogout from "@/hooks/useLogout";

const linkClass =
  "text-base text-white hover:bg-white/15 hover:text-white dark:hover:bg-white/15";

/** Górny pasek stron publicznych; biały, bo leży na zdjęciu lub granacie. */
const Navbar = () => {
  const { user, isPending } = useAuth();
  const logout = useLogout();

  return (
    <nav
      aria-label="Główna nawigacja"
      className="mx-auto flex w-full max-w-6xl items-center gap-1 px-4 py-4 md:px-6"
    >
      <Link
        to="/"
        className="mr-auto flex items-center gap-2 font-lora text-2xl font-semibold text-white"
      >
        <MountainSnow className="size-6" aria-hidden />
        HikeUp
      </Link>
      <Button asChild variant="ghost" className={linkClass}>
        <Link to="/discover">Trasy</Link>
      </Button>
      {user ? (
        <>
          <Button asChild variant="ghost" className={linkClass}>
            <Link to="/dashboard">
              <LayoutDashboard /> Panel
            </Link>
          </Button>
          <Button
            variant="ghost"
            className={linkClass}
            aria-label="Wyloguj się"
            onClick={logout}
          >
            <LogOut /> <span className="max-sm:hidden">Wyloguj się</span>
          </Button>
        </>
      ) : (
        !isPending && (
          <Button asChild variant="ghost" className={linkClass}>
            <Link to="/login">
              <UserRound /> Zaloguj się
            </Link>
          </Button>
        )
      )}
    </nav>
  );
};

export default Navbar;
