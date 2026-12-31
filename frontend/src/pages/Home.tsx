import { Flag, Footprints, MapPin, MapPlus, Save } from "lucide-react";
import { Link } from "react-router-dom";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import PeakSearch from "@/components/home/PeakSearch";
import RandomTrails from "@/components/home/RandomTrails";
import { Button } from "@/components/ui/button";

const steps = [
  {
    icon: Footprints,
    title: "Wybierz start",
    text: "Kliknij na mapie miejsce, z którego ruszasz.",
  },
  {
    icon: MapPin,
    title: "Dodaj przystanki",
    text: "Schronisko, szczyt albo dowolny punkt po drodze.",
  },
  {
    icon: Flag,
    title: "Wskaż metę",
    text: "Wyznaczymy szlak, czas przejścia i sumę podejść.",
  },
  {
    icon: Save,
    title: "Zapisz trasę",
    text: "Znajdziesz ją w swoim panelu przed wyjściem.",
  },
];

const regions = [
  { name: "Tatry", image: "/assets/img/home/tatry.webp" },
  { name: "Beskid Sądecki", image: "/assets/img/home/beskid-sadecki.webp" },
  { name: "Beskid Wyspowy", image: "/assets/img/home/beskid-wyspowy.webp" },
];

const Home = () => (
  <div className="min-h-screen bg-background text-foreground dark:scheme-dark">
    <header className="relative isolate flex min-h-[min(46rem,92svh)] flex-col bg-sidebar text-white">
      <img
        src="/assets/img/home/hero.webp"
        alt=""
        fetchPriority="high"
        className="absolute inset-0 -z-20 size-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#050c28]/80 via-[#050c28]/40 to-transparent" />
      <Navbar />
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-6 px-4 py-16 md:px-6">
        <h1 className="font-lora text-5xl leading-tight font-semibold text-balance md:text-7xl">
          Wędrówka marzeń?
          <br />
          Znajdziesz ją z&nbsp;HikeUp
        </h1>
        <p className="max-w-xl text-lg md:text-xl">
          Zaplanuj trasę po szlakach Tatr i Beskidów, sprawdź czas przejścia
          i&nbsp;zbieraj zdobyte szczyty.
        </p>
        <PeakSearch />
        <Button
          asChild
          size="lg"
          className="w-fit bg-sidebar-primary text-base text-sidebar-primary-foreground hover:bg-white"
        >
          <Link to="/dashboard/plan-route">
            <MapPlus /> Zaplanuj trasę
          </Link>
        </Button>
      </div>
    </header>

    <main className="mx-auto max-w-6xl space-y-24 px-4 py-20 md:px-6">
      <section className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-lora text-3xl font-semibold md:text-4xl">
            Proponowane trasy
          </h2>
          <Button asChild variant="outline">
            <Link to="/discover">Zobacz wszystkie trasy</Link>
          </Button>
        </div>
        <RandomTrails />
      </section>

      <section className="space-y-10">
        <div className="max-w-2xl space-y-3">
          <h2 className="font-lora text-3xl font-semibold md:text-4xl">
            Zaplanuj trasę
          </h2>
          <p className="text-lg text-muted-foreground">
            Twórz świadome i bezpieczne wyprawy dzięki przemyślanemu planowaniu.
          </p>
        </div>
        {/* Przerywana linia jak wyznaczona trasa na mapie w planerze. */}
        <ol className="grid md:grid-cols-4">
          {steps.map(({ icon: Icon, title, text }) => (
            <li
              key={title}
              className="group relative flex gap-5 pb-10 last:pb-0 md:block md:pr-8 md:pb-0"
            >
              <span
                aria-hidden
                className="absolute top-12 bottom-0 left-6 border-l-3 border-dashed border-[#9333ea] group-last:hidden md:top-6 md:right-0 md:bottom-auto md:left-12 md:border-t-3 md:border-l-0 dark:border-[#b06cf5]"
              />
              <span className="relative flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Icon className="size-5" aria-hidden />
              </span>
              <div className="md:mt-5">
                <h3 className="font-lora text-xl font-semibold">{title}</h3>
                <p className="mt-1 text-muted-foreground">{text}</p>
              </div>
            </li>
          ))}
        </ol>
        <Button asChild size="lg">
          <Link to="/dashboard/plan-route">
            <MapPlus /> Otwórz planer
          </Link>
        </Button>
      </section>

      <section className="space-y-8">
        <h2 className="font-lora text-3xl font-semibold md:text-4xl">
          Odkryj trasy w regionie
        </h2>
        <ul className="grid gap-6 md:grid-cols-3">
          {regions.map(({ name, image }) => (
            <li key={name}>
              <Link
                to={`/discover/${name}`}
                className="group relative block overflow-hidden rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring"
              >
                <img
                  src={image}
                  alt=""
                  loading="lazy"
                  className="aspect-4/3 w-full object-cover transition-transform duration-500 group-hover:scale-105 md:aspect-4/5"
                />
                <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-[#050c28]/90 to-transparent px-5 pt-20 pb-5 font-lora text-2xl font-semibold text-white">
                  {name}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
    <Footer />
  </div>
);

export default Home;
