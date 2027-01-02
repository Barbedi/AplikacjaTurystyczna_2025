import { Text as NativeText, TextProps } from "react-native";
import { cn } from "@/src/utils/cn";

/** Tekst w czcionce i kolorze aplikacji. */
export const Text = ({ className, ...props }: TextProps) => (
  <NativeText
    className={cn("font-sans text-base text-foreground", className)}
    {...props}
  />
);

/** Nagłówek krojem Lora, jak na stronie WWW. */
export const Heading = ({ className, ...props }: TextProps) => (
  <NativeText
    accessibilityRole="header"
    className={cn("font-lora text-lg text-foreground", className)}
    {...props}
  />
);
