const plugin = require("tailwindcss/plugin");
const { light, dark } = require("./src/theme/palette");

/** "#1f5fbf" → "31 95 191", żeby działały klasy typu bg-primary/20 */
const toVariables = (colors) =>
  Object.fromEntries(
    Object.entries(colors).map(([name, hex]) => [
      `--${name}`,
      hex.match(/\w\w/g).map((part) => parseInt(part, 16)).join(" "),
    ]),
  );

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: Object.fromEntries(
        Object.keys(light).map((name) => [
          name,
          `rgb(var(--${name}) / <alpha-value>)`,
        ]),
      ),
      // W React Native każda grubość czcionki to osobna rodzina.
      fontFamily: {
        sans: ["Figtree_400Regular"],
        "sans-medium": ["Figtree_500Medium"],
        "sans-semibold": ["Figtree_600SemiBold"],
        lora: ["Lora_600SemiBold"],
      },
    },
  },
  plugins: [
    plugin(({ addBase }) =>
      addBase({ ":root": toVariables(light), ".dark:root": toVariables(dark) }),
    ),
  ],
};
