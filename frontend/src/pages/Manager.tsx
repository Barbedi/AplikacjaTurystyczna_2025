import { Suspense, useState } from "react";
import { Outlet } from "react-router-dom";
import DashboardMenu from "../components/Manager/Dashboard/DashboardMenu";
import PageMessage from "../components/PageMessage";
import MenuBarTop from "../components/Manager/Dashboard/MenuBarTop";

const Manager = () => {
  const [title, setTitle] = useState<string>("");

  return (
    <div className="min-h-screen bg-gradient-to-b from-grad1 to-grad2">
      <div className="flex flex-row min-h-screen relative">
        <div className="relative h-auto min-h-screen border-r-2 border-white">
          <DashboardMenu title={title} setTitle={setTitle} />
        </div>
        <div className="flex-1 flex flex-col">
          <MenuBarTop />
          <div className="flex-1 p-4 overflow-x-hidden">
            <Suspense fallback={<PageMessage>Ładowanie...</PageMessage>}>
              <Outlet />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Manager;
