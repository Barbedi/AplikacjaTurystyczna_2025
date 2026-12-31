// Kształty ikon Material Icons (Apache 2.0).
const steps = [
  {
    icon: "M13.5 5.5c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2m4 5.28c-1.23-.37-2.22-1.17-2.8-2.18l-1-1.6c-.41-.65-1.11-1-1.84-1-.78 0-1.59.5-1.78 1.44S7 23 7 23h2.1l1.8-8 2.1 2v6h2v-7.5l-2.1-2 .6-3c1 1.15 2.41 2.01 4 2.34V23H19V9h-1.5zM7.43 13.13l-2.12-.41c-.54-.11-.9-.63-.79-1.17l.76-3.93c.21-1.08 1.26-1.79 2.34-1.58l1.16.23z",
    title: "Wybierz punkt startowy",
    text: "Kliknij na mapie miejsce lub wpisz miejsce, z którego chcesz wyruszyć.",
  },
  {
    icon: "M14.4 6 14 4H5v17h2v-7h5.6l.4 2h7V6z",
    title: "Dodaj punkty pośrednie (opcjonalnie)",
    text: "Jeśli chcesz, dodaj przystanki lub ciekawe miejsca po drodze.",
  },
  {
    icon: "M9.5 5.5c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2M5.75 8.9 3 23h2.1l1.75-8L9 17v6h2v-7.55L8.95 13.4l.6-3C10.85 12 12.8 13 15 13v-2c-1.85 0-3.45-1-4.35-2.45l-.95-1.6C9.35 6.35 8.7 6 8 6q-.375 0-.75.15L2 8.3V13h2V9.65zM13 2v7h3.75v14h1.5V9H22V2zm5.01 6V6.25H14.5v-1.5h3.51V3l2.49 2.5z",
    title: "Dodaj punkt docelowy",
    text: "Wybierz miejsce, do którego chcesz dojść.",
  },
  {
    icon: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2m-2 15-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8z",
    title: "Zatwierdź trasę i zapisz plan",
    text: "Gotowe? Zapisz trasę i ruszaj na wyprawę z HikeUp!",
  },
];

const PlanRoute = () => (
  <div className="flex flex-col md:flex-row items-stretch justify-between font-lora lg:gap-8 gap-5 w-full">
    {steps.map(({ icon, title, text }) => (
      <div
        key={title}
        className="text-white w-full md:w-1/4 group flex flex-col items-center text-center h-full"
      >
        <svg
          viewBox="0 0 24 24"
          width={90}
          height={90}
          fill="currentColor"
          aria-hidden
          className="mb-4 group-hover:animate-bounce"
        >
          <path d={icon} />
        </svg>
        <h1 className="text-xl md:text-2xl xl:text-3xl 2xl:text-4xl mb-4 duration-300">
          {title}
        </h1>
        <span className="text-xl 2xl:text-2xl">{text}</span>
      </div>
    ))}
  </div>
);

export default PlanRoute;
