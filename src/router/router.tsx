import AppLayout from "@/components/layout/app-layout";
import LoginPage from "@/pages/auth/login/login";
import RegisterPage from "@/pages/auth/register/register";
import NotFoundPage from "@/pages/error/not-found";
import HomePage from "@/pages/homepage/homepage";
import EventsPage from "@/pages/events/events";
import LocationsPage from "@/pages/locations/locations";
import ReservationsPage from "@/pages/events/reservations";
import LocationReservationsPage from "@/pages/locations/location-reservations";
import OffersPage from "@/pages/offers/offers";
import UsersPage from "@/pages/users/users";
import RolesPage from "@/pages/roles/roles";
import PermissionsPage from "@/pages/permissions/permissions";
import BusinessPage from "@/pages/business/business";
import NoAccessPage from "@/pages/error/no-access";
import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from "react-router-dom";
import PhoneVerificationPage from "@/pages/auth/register/phoneVerification";
import CodeVerificationPage from "@/pages/auth/register/codeVerification";
import { AuthProvider } from "@/context/auth-context";
import { ProtectedRoute } from "@/components/auth/protected-route";
import BusinessProvider from "@/context/business-context";
import ResetPasswordPage from "@/pages/auth/resetPassword/resetPassword";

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
        path: "business",
        element: <BusinessPage />,
      },
      {
        path: "users",
        element: <UsersPage />,
      },
      {
        path: "roles",
        element: <RolesPage />,
      },
      {
        path: "permissions",
        element: <PermissionsPage />,
      },
      {
        path: "events",
        element: <EventsPage />,
      },
      {
        path: "events/:eventId/reservations",
        element: <ReservationsPage />,
      },
      {
        path: "locations",
        element: <LocationsPage />,
      },
      {
        path: "locations/:locationId/reservations",
        element: <LocationReservationsPage />,
      },
      {
        path: "offers",
        element: <OffersPage />,
      },
      {
        path: "offers/:locationId",
        element: <OffersPage />,
      },
      {
        path: "offers/:locationId/category/:categoryId",
        element: <OffersPage />,
      },
    ],
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/no-access",
    element: <NoAccessPage />,
  },
  {
    path: "/register",
    element: <RegisterPage />,
  },
  {
    path: "/phone-verification",
    element: <PhoneVerificationPage />,
  },
  {
    path: "/code-verification",
    element: <CodeVerificationPage />,
  },
  {
    path: "/reset-password",
    element: <ResetPasswordPage />,
  },
  {
    path: "*",
    element: <NotFoundPage />,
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
