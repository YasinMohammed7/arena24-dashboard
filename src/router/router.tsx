import AppLayout from "@/components/layout/app-layout";
import Login from "@/pages/auth/login/login";
import Register from "@/pages/auth/register/register";
import NotFound from "@/pages/error/not-found";
import HomePage from "@/pages/homepage/homepage";
import Events from "@/pages/events/events";
import Locations from "@/pages/locations/locations";
import Reservations from "@/pages/events/reservations";
import Offers from "@/pages/offers/offers";
import UsersPage from "@/pages/users/users";
import NoAccess from "@/pages/error/no-access";
import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from "react-router-dom";
import PhoneVerification from "@/pages/auth/register/phoneVerification";
import CodeVerification from "@/pages/auth/register/codeVerification";
import { AuthProvider } from "@/context/auth-context";
import { ProtectedRoute } from "@/components/auth/protected-route";
import BusinessProvider from "@/context/business-context";
import ResetPassword from "@/pages/auth/resetPassword/resetPassword";

const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/home" replace={true} />,
      },
      {
        path: "home",
        element: <HomePage />,
      },
      {
        path: "users",
        element: <UsersPage />,
      },
      {
        path: "events",
        element: <Events />,
      },
      {
        path: "events/:eventId/reservations",
        element: <Reservations />,
      },
      {
        path: "locations",
        element: <Locations />,
      },
      {
        path: "offers",
        element: <Offers />,
      },
      {
        path: "offers/:locationId",
        element: <Offers />,
      },
      {
        path: "offers/:locationId/category/:categoryId",
        element: <Offers />,
      },
    ],
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/no-access",
    element: <NoAccess />,
  },
  {
    path: "/register",
    element: <Register />,
  },
  {
    path: "/phone-verification",
    element: <PhoneVerification />,
  },
  {
    path: "/code-verification",
    element: <CodeVerification />,
  },
  {
    path: "/reset-password",
    element: <ResetPassword />,
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);

export default function WebRouter() {
  return (
    <AuthProvider>
      <BusinessProvider>
        <RouterProvider router={router} />
      </BusinessProvider>
    </AuthProvider>
  );
}
