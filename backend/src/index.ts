import app from "./server";
import { runMigrations } from "./migrate";

const port = Number(process.env["PORT"]) || 6868;

runMigrations()
  .then(() => {
    app.listen(port, "0.0.0.0", () => {
      console.log(`🚀 Serwer działa na http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("Nie udało się przygotować bazy:", error);
    process.exit(1);
  });
