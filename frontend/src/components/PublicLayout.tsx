import Footer from "./Footer";
import Navbar from "./Navbar";

/** Układ stron publicznych: granatowy pasek, treść i stopka. */
const PublicLayout = ({ children }: { children: React.ReactNode }) => (
  <div className="flex min-h-svh flex-col">
    <header className="bg-sidebar">
      <Navbar />
    </header>
    <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-10 md:px-6">
      {children}
    </main>
    <Footer />
  </div>
);

export default PublicLayout;
