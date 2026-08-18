import {
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import { ROUTES } from "../constants/routes";

import { DashboardLayout } from "../layouts/DashboardLayout";

import { LandingPage } from "../pages/landing/LandingPage";

import { ForgotPasswordPage } from "../pages/auth/ForgotPasswordPage";
import { LoginPage } from "../pages/auth/LoginPage";
import { OtpVerificationPage } from "../pages/auth/OtpVerificationPage";
import { RegisterPage } from "../pages/auth/RegisterPage";
import { ResetPasswordPage } from "../pages/auth/ResetPasswordPage";

import { CardPreviewPage } from "../pages/cards/CardPreviewPage";
import { CardsPage } from "../pages/cards/CardsPage";
import { CreateCardPage } from "../pages/cards/CreateCardPage";

import { DashboardPage } from "../pages/dashboard/DashboardPage";

import { PublicCardPage } from "../pages/public-card/PublicCardPage";
import { LeadsPage } from "../pages/leads/LeadsPage";
import { CustomersPage } from "../pages/customers/CustomersPage";

import AppointmentsPage from "../pages/appointments/AppointmentsPage";
import FollowUpsPage from "../pages/follow-ups/FollowUpsPage";

import { AnalyticsPage } from "../pages/analytics/AnalyticsPage";
import { AIAssistantPage } from "../pages/ai/AIAssistantPage";
import { NotificationsPage } from "../pages/notifications/NotificationsPage";
import { ReportsPage } from "../pages/reports/ReportsPage";
import { SettingsPage } from "../pages/settings/SettingsPage";
import { NfcPage } from "../pages/nfc/NfcPage";
import { QrPage } from "../pages/qr/QrPage";
import { ProfilePage } from "../pages/profile/ProfilePage";

/* =========================================================
   TEMPORARY PAGE
========================================================= */

type TemporaryPageProps = {
  title: string;
  description: string;
};

function TemporaryPage({
  title,
  description,
}: TemporaryPageProps) {
  return (
    <main>
      <section>
        <div
          className="surface animate-fade-up"
          style={{
            display: "grid",
            width: "100%",
            minHeight:
              "calc(100vh - 120px)",
            padding:
              "clamp(24px, 5vw, 60px)",
            placeItems: "center",
            textAlign: "center",
          }}
        >
          <div>
            <p
              style={{
                margin: "0 0 12px",
                color:
                  "var(--color-primary)",
                fontSize: "15px",
                fontWeight: 900,
              }}
            >
              SmartTap Enterprise
            </p>

            <h1
              style={{
                margin: 0,
                color: "#0e0b2f",
                fontSize:
                  "clamp(38px, 5vw, 68px)",
                fontWeight: 900,
                lineHeight: 1.05,
                letterSpacing:
                  "-0.05em",
              }}
            >
              {title}
            </h1>

            <p
              style={{
                maxWidth: "600px",
                margin:
                  "20px auto 0",
                color: "#716d7f",
                fontSize: "17px",
                fontWeight: 700,
                lineHeight: 1.7,
              }}
            >
              {description}
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

/* =========================================================
   APP ROUTER
========================================================= */

export function AppRouter() {
  return (
    <Routes>
      {/* ===================================================
          LANDING PAGE
      =================================================== */}

      <Route
        path={ROUTES.HOME}
        element={<LandingPage />}
      />

      {/* ===================================================
          AUTHENTICATION
      =================================================== */}

      <Route
        path={ROUTES.AUTH.LOGIN}
        element={<LoginPage />}
      />

      <Route
        path={ROUTES.AUTH.REGISTER}
        element={<RegisterPage />}
      />

      <Route
        path={
          ROUTES.AUTH.FORGOT_PASSWORD
        }
        element={
          <ForgotPasswordPage />
        }
      />

      <Route
        path={
          ROUTES.AUTH.VERIFY_OTP
        }
        element={
          <OtpVerificationPage />
        }
      />

      <Route
        path={
          ROUTES.AUTH.RESET_PASSWORD
        }
        element={
          <ResetPasswordPage />
        }
      />

      {/* ===================================================
          PUBLIC SMART CARD PAGE
      =================================================== */}

      <Route
        path="/card/:slug"
        element={<PublicCardPage />}
      />

      {/* ===================================================
          SMARTTAP APPLICATION
      =================================================== */}

      <Route
        element={<DashboardLayout />}
      >
        {/* DASHBOARD */}

        <Route
          path={ROUTES.DASHBOARD}
          element={<DashboardPage />}
        />

        {/* CARDS */}

        <Route
          path={ROUTES.CARDS}
          element={<CardsPage />}
        />

        <Route
          path={ROUTES.CREATE_CARD}
          element={<CreateCardPage />}
        />

        <Route
          path={ROUTES.CARD_PREVIEW}
          element={<CardPreviewPage />}
        />

        {/* LEADS */}

        <Route
          path={ROUTES.LEADS}
          element={<LeadsPage />}
        />

        {/* CUSTOMERS */}

        <Route
          path={ROUTES.CUSTOMERS}
          element={<CustomersPage />}
        />

        {/* =================================================
            APPOINTMENTS
        ================================================= */}

        <Route
          path={ROUTES.APPOINTMENTS}
          element={<AppointmentsPage />}
        />

        {/* =================================================
            FOLLOW UPS
        ================================================= */}

        <Route
          path={ROUTES.FOLLOW_UPS}
          element={<FollowUpsPage />}
        />

        {/* ANALYTICS */}

        <Route
          path={ROUTES.ANALYTICS}
          element={<AnalyticsPage />}
        />

        {/* NFC */}

        <Route
          path={ROUTES.NFC}
          element={<NfcPage />}
        />

        {/* QR */}

        <Route
          path={ROUTES.QR}
          element={<QrPage />}
        />

        {/* AI ASSISTANT */}

        <Route
          path={ROUTES.AI_ASSISTANT}
          element={<AIAssistantPage />}
        />

        {/* NOTIFICATIONS */}

        <Route
          path={ROUTES.NOTIFICATIONS}
          element={<NotificationsPage />}
        />

        {/* REPORTS */}

        <Route
          path={ROUTES.REPORTS}
          element={<ReportsPage />}
        />

        {/* PROFILE */}

        <Route
          path="/profile"
          element={<ProfilePage />}
        />

        {/* SETTINGS */}

        <Route
          path={ROUTES.SETTINGS}
          element={<SettingsPage />}
        />
      </Route>

      {/* ===================================================
          ERROR PAGES
      =================================================== */}

      <Route
        path={
          ROUTES.ERRORS.UNAUTHORIZED
        }
        element={
          <TemporaryPage
            title="Access Restricted"
            description="You do not have permission to access this SmartTap workspace."
          />
        }
      />

      <Route
        path={
          ROUTES.ERRORS.NOT_FOUND
        }
        element={
          <TemporaryPage
            title="Page Not Found"
            description="The SmartTap page you are looking for does not exist or has been moved."
          />
        }
      />

      <Route
        path="*"
        element={
          <Navigate
            to={
              ROUTES.ERRORS.NOT_FOUND
            }
            replace
          />
        }
      />
    </Routes>
  );
}