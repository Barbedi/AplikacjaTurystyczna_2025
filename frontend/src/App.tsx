import { lazy, Suspense } from "react";
import { createBrowserRouter, Outlet, RouterProvider } from "react-router-dom";
import PageMessage from "./components/PageMessage";
import ErrorBoundary from "./pages/ErrorBoundary";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import GuestRoute from "./routing/GuestRoute";
import ProtectedRoute from "./routing/ProtectedRoute";

// Każdy ekran pobiera się dopiero przy wejściu na niego.
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const TrailsPublic = lazy(() => import("./pages/TrailsPublic"));
const PeaksPublic = lazy(() => import("./pages/PeaksPublic"));
const Discover = lazy(() => import("./pages/Discover"));
const RegionPage = lazy(() => import("./pages/Region"));
const Manager = lazy(() => import("./pages/Manager"));
const Dashboard = lazy(() => import("./pages/Manager/Dashboard"));
const PlanRoute = lazy(() => import("./pages/Manager/PlanRoute"));
const MyProfile = lazy(() => import("./pages/Manager/MyProfile"));
const MyRoutes = lazy(() => import("./pages/Manager/MyRoutes"));
const EditTrailPage = lazy(() => import("./pages/Manager/EditTrailPage"));
const MyPeaks = lazy(() => import("./pages/Manager/MyPeaks"));
const EditCrownPage = lazy(() => import("./pages/Manager/EditCrownPage"));
const MyReviews = lazy(() => import("./pages/Manager/MyReviews"));
const CrownPeaks = lazy(() => import("./pages/Manager/CrownPeaks"));
const CrownPolandPage = lazy(() => import("./pages/Manager/CrownPolandPage"));
const CrownBeskidPage = lazy(() => import("./pages/Manager/CrownBeskidPage"));
const Recommended = lazy(() => import("./pages/Manager/Recommended"));
const FavoriteRoutes = lazy(() => import("./pages/Manager/FavoriteRoutes"));
const CommunityList = lazy(() => import("./pages/Manager/CommunityList"));
const CommunityTrails = lazy(() => import("./pages/Manager/CommunityTrails"));
const Groups = lazy(() => import("./pages/Manager/Groups"));
const GroupPage = lazy(() => import("./pages/Manager/GroupPage"));
const Statistics = lazy(() => import("./pages/Manager/Statistics"));
const Moderation = lazy(() => import("./pages/Manager/Moderation"));

const router = createBrowserRouter([
  {
    element: (
      <Suspense fallback={<PageMessage>Ładowanie...</PageMessage>}>
        <Outlet />
      </Suspense>
    ),
    errorElement: <ErrorBoundary />,
    children: [
      { index: true, element: <Home /> },
      {
        path: "login",
        element: (
          <GuestRoute>
            <Login />
          </GuestRoute>
        ),
      },
      {
        path: "register",
        element: (
          <GuestRoute>
            <Register />
          </GuestRoute>
        ),
      },
      { path: "trails/:id", element: <TrailsPublic /> },
      { path: "peaks/:id", element: <PeaksPublic /> },
      { path: "discover", element: <Discover /> },
      { path: "discover/:region", element: <RegionPage /> },
      {
        path: "dashboard",
        element: (
          <ProtectedRoute>
            <Manager />
          </ProtectedRoute>
        ),
        children: [
          { index: true, element: <Dashboard /> },
          { path: "plan-route", element: <PlanRoute /> },
          { path: "edit-route/:id", element: <PlanRoute /> },
          { path: "my-profile", element: <MyProfile /> },
          { path: "my-routes", element: <MyRoutes /> },
          { path: "my-routes/:id", element: <EditTrailPage /> },
          { path: "my-peaks", element: <MyPeaks /> },
          { path: "my-peaks/:id", element: <EditCrownPage /> },
          { path: "my-reviews", element: <MyReviews /> },
          { path: "crown-peaks", element: <CrownPeaks /> },
          { path: "crown-peaks/crown-poland", element: <CrownPolandPage /> },
          { path: "crown-peaks/crown-poland/:id", element: <EditCrownPage /> },
          { path: "crown-peaks/crown-beskid", element: <CrownBeskidPage /> },
          { path: "crown-peaks/crown-beskid/:id", element: <EditCrownPage /> },
          { path: "recommended", element: <Recommended /> },
          { path: "recommended/:id", element: <EditTrailPage /> },
          { path: "favorite-routes", element: <FavoriteRoutes /> },
          { path: "favorite-routes/:id", element: <EditTrailPage /> },
          { path: "community-trails", element: <CommunityList /> },
          { path: "community-trails/:id", element: <CommunityTrails /> },
          { path: "community-trails/edit/:id", element: <EditTrailPage /> },
          { path: "groups", element: <Groups /> },
          { path: "groups/:id", element: <GroupPage /> },
          { path: "statistics", element: <Statistics /> },
          {
            path: "moderation",
            element: (
              <ProtectedRoute role="admin">
                <Outlet />
              </ProtectedRoute>
            ),
            children: [
              { index: true, element: <Moderation /> },
              { path: ":id", element: <EditTrailPage /> },
            ],
          },
        ],
      },
      { path: "*", element: <NotFound /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
