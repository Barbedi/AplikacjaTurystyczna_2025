import { useEffect, useState } from "react";
import { Redirect } from "expo-router";
import { restoreSession } from "@/src/config/api";

export default function Index() {
  const [loggedIn, setLoggedIn] = useState<boolean>();

  useEffect(() => {
    restoreSession()
      .catch(() => false)
      .then(setLoggedIn);
  }, []);

  if (loggedIn === undefined) return null;
  return <Redirect href={loggedIn ? "/(dashboard)/home" : "/login"} />;
}
