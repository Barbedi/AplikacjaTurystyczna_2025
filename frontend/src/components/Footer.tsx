import { Link } from "react-router-dom";
import ThemeToggle from "./panel/ThemeToggle";

const Footer = () => (
  <footer className="border-t">
    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-4 px-4 py-8 text-sm text-muted-foreground md:px-6">
      <p>&copy; {new Date().getFullYear()} HikeUp</p>
      <div className="flex items-center gap-6">
        <Link to="/discover" className="hover:text-foreground hover:underline">
          Trasy
        </Link>
        <Link
          to="/dashboard/plan-route"
          className="hover:text-foreground hover:underline"
        >
          Planer
        </Link>
        <ThemeToggle />
      </div>
    </div>
  </footer>
);

export default Footer;
