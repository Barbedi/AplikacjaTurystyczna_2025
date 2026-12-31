import { MountainSnow } from "lucide-react";
import { Link } from "react-router-dom";

interface AuthLayoutProps {
  title: string;
  /** Zachęta na zdjęciu obok formularza. */
  text: string;
  children: React.ReactNode;
}

/** Logowanie i rejestracja: zdjęcie z lewej, formularz z prawej. */
const AuthLayout = ({ title, text, children }: AuthLayoutProps) => (
  <div className="grid min-h-svh grid-rows-[auto_1fr] lg:grid-cols-2 lg:grid-rows-1">
    <div className="relative isolate flex flex-col justify-between gap-10 bg-sidebar p-6 text-white lg:p-12">
      <img
        src="/assets/img/home/hero.webp"
        alt=""
        className="absolute inset-0 -z-20 size-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-[#050c28]/90 to-[#050c28]/20" />
      <Link
        to="/"
        className="flex w-fit items-center gap-2 font-lora text-2xl font-semibold"
      >
        <MountainSnow className="size-6" aria-hidden />
        HikeUp
      </Link>
      <p className="max-w-lg font-lora text-2xl text-balance lg:text-4xl">
        {text}
      </p>
    </div>
    <main className="flex justify-center px-6 py-10 lg:items-center">
      <div className="w-full max-w-sm space-y-6">
        <h1 className="font-lora text-3xl font-semibold">{title}</h1>
        {children}
      </div>
    </main>
  </div>
);

export default AuthLayout;
