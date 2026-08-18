import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  BrainCircuit,
  Building2,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  Wifi,
} from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "../../components/ui/Button";
import { Checkbox } from "../../components/ui/Checkbox";
import { Input } from "../../components/ui/Input";
import { ROUTES } from "../../constants/routes";

import { loginUser } from "../../services/auth/authApi";

import "./LoginPage.css";

type LoginFormErrors = {
  email?: string;
  password?: string;
};

const EMAIL_PATTERN =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [rememberMe, setRememberMe] =
    useState(true);

  const [errors, setErrors] =
    useState<LoginFormErrors>({});

  const [isLoading, setIsLoading] =
    useState(false);

  /* =========================================================
     VALIDATE LOGIN FORM
  ========================================================= */

  const validateForm = (): boolean => {
    const nextErrors: LoginFormErrors = {};

    const normalizedEmail =
      email.trim();

    if (!normalizedEmail) {
      nextErrors.email =
        "Work email is required.";
    } else if (
      !EMAIL_PATTERN.test(
        normalizedEmail,
      )
    ) {
      nextErrors.email =
        "Enter a valid business email address.";
    }

    if (!password) {
      nextErrors.password =
        "Password is required.";
    } else if (
      password.length < 8
    ) {
      nextErrors.password =
        "Password must contain at least 8 characters.";
    }

    setErrors(nextErrors);

    return (
      Object.keys(nextErrors).length === 0
    );
  };

  /* =========================================================
     LOGIN SUBMIT
  ========================================================= */

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!validateForm()) {
      toast.error(
        "Please check the highlighted fields.",
      );

      return;
    }

    setIsLoading(true);

    try {
      /* =====================================================
         REAL BACKEND LOGIN
      ===================================================== */

      const loginResponse =
        await loginUser({
          email: email.trim(),
          password,
        });

      console.log(
        "LOGIN SUCCESS:",
        loginResponse,
      );

      /* =====================================================
         REMEMBER EMAIL
      ===================================================== */

      if (rememberMe) {
        window.localStorage.setItem(
          "smarttap.rememberedEmail",
          email.trim(),
        );
      } else {
        window.localStorage.removeItem(
          "smarttap.rememberedEmail",
        );
      }

      /* =====================================================
         LOGIN SUCCESS
      ===================================================== */

      toast.success(
        "Welcome back to SmartTap.",
      );

      /* =====================================================
         MOVE TO DASHBOARD

         Dashboard will call:
         GET /users/me

         using the access token saved by loginUser()
      ===================================================== */

      navigate(
        ROUTES.DASHBOARD,
        {
          replace: true,
        },
      );
    } catch (error) {
      console.error(
        "SmartTap login failed:",
        error,
      );

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to sign in. Please verify your credentials and try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="login-page">
      {/* =====================================================
          BACKGROUND
      ===================================================== */}

      <div
        className="login-page__ambient login-page__ambient--one"
        aria-hidden="true"
      />

      <div
        className="login-page__ambient login-page__ambient--two"
        aria-hidden="true"
      />

      <section
        className="login-shell"
        aria-label="SmartTap account login"
      >
        {/* ===================================================
            LEFT SHOWCASE
        =================================================== */}

        <aside className="login-showcase">
          <div
            className="login-showcase__grid"
            aria-hidden="true"
          />

          <div
            className="login-showcase__glow"
            aria-hidden="true"
          />

          <div
            className="login-showcase__orb login-showcase__orb--one"
            aria-hidden="true"
          />

          <div
            className="login-showcase__orb login-showcase__orb--two"
            aria-hidden="true"
          />

          {/* =================================================
              BRAND
          ================================================= */}

          <header className="login-brand">
            <div className="login-brand__mark">
              <Wifi
                size={24}
                strokeWidth={2.8}
                aria-hidden="true"
              />
            </div>

            <div className="login-brand__content">
              <strong>
                SmartTap
              </strong>

              <span>
                Powered by AiGONIC Innovations Pvt. Ltd.
              </span>
            </div>
          </header>

          {/* =================================================
              SHOWCASE CONTENT
          ================================================= */}

          <div className="login-showcase__content">
            <div className="login-eyebrow">
              <Sparkles
                size={16}
                aria-hidden="true"
              />

              <span>
                AI-powered digital business ecosystem
              </span>
            </div>

            <h1>
              One smart tap.

              <span>
                Infinite possibilities.
              </span>
            </h1>

            <p>
              Manage digital identities,
              CRM operations, customer
              relationships, NFC interactions,
              QR engagement and intelligent
              business insights from one secure
              enterprise workspace.
            </p>

            {/* ===============================================
                FEATURES
            =============================================== */}

            <div className="login-feature-list">
              <article className="login-feature-card">
                <div className="login-feature-card__icon">
                  <BadgeCheck
                    size={20}
                    aria-hidden="true"
                  />
                </div>

                <div>
                  <strong>
                    Smart Digital Identity
                  </strong>

                  <span>
                    Build and share premium NFC
                    and QR-enabled professional
                    profiles.
                  </span>
                </div>
              </article>

              <article className="login-feature-card">
                <div className="login-feature-card__icon">
                  <BrainCircuit
                    size={20}
                    aria-hidden="true"
                  />
                </div>

                <div>
                  <strong>
                    AI Business Intelligence
                  </strong>

                  <span>
                    Convert business activity
                    into actionable insights and
                    smarter decisions.
                  </span>
                </div>
              </article>

              <article className="login-feature-card">
                <div className="login-feature-card__icon">
                  <Building2
                    size={20}
                    aria-hidden="true"
                  />
                </div>

                <div>
                  <strong>
                    Enterprise Workspace
                  </strong>

                  <span>
                    Organize teams, customers,
                    leads and business operations
                    securely.
                  </span>
                </div>
              </article>

              <article className="login-feature-card">
                <div className="login-feature-card__icon">
                  <BarChart3
                    size={20}
                    aria-hidden="true"
                  />
                </div>

                <div>
                  <strong>
                    Live Performance Analytics
                  </strong>

                  <span>
                    Track engagement,
                    conversions and growth from
                    a unified dashboard.
                  </span>
                </div>
              </article>
            </div>
          </div>

          {/* =================================================
              SMART NETWORK CARD
          ================================================= */}

          <div
            className="login-smart-card"
            aria-label="SmartTap secure network status"
          >
            <div className="login-smart-card__top">
              <div className="login-smart-card__avatar">
                AI
              </div>

              <div>
                <strong>
                  AiGONIC Smart Network
                </strong>

                <span>
                  Enterprise connection secured
                </span>
              </div>

              <span
                className="login-smart-card__status"
                title="Connected"
              />
            </div>

            <div
              className="login-smart-card__signal"
              aria-hidden="true"
            >
              <span />
              <span />
              <span />
              <span />
            </div>

            <div className="login-smart-card__footer">
              <span>
                SmartTap Enterprise Identity
              </span>

              <ShieldCheck
                size={21}
                aria-hidden="true"
              />
            </div>
          </div>

          {/* =================================================
              FOOTER
          ================================================= */}

          <footer className="login-showcase__footer">
            <span>
              © 2026 AiGONIC Innovations Pvt. Ltd.
            </span>

            <span>
              Secure • Scalable • Intelligent
            </span>
          </footer>
        </aside>

        {/* ===================================================
            LOGIN FORM SIDE
        =================================================== */}

        <section className="login-form-panel">
          {/* =================================================
              MOBILE BRAND
          ================================================= */}

          <div className="login-form-panel__mobile-brand">
            <div className="login-brand__mark">
              <Wifi
                size={22}
                strokeWidth={2.8}
                aria-hidden="true"
              />
            </div>

            <div className="login-mobile-brand__content">
              <strong>
                SmartTap
              </strong>

              <span>
                Powered by AiGONIC Innovations Pvt. Ltd.
              </span>
            </div>
          </div>

          <div className="login-form-wrapper animate-fade-up">
            {/* ===============================================
                FORM HEADING
            =============================================== */}

            <div className="login-form-heading">
              <span className="login-form-heading__badge">
                Welcome back
              </span>

              <h2>
                Sign in to your intelligent workspace
              </h2>

              <p>
                Access your SmartTap digital
                identity, CRM, customers, leads,
                analytics and AI-powered
                business tools.
              </p>
            </div>

            {/* ===============================================
                LOGIN FORM
            =============================================== */}

            <form
              className="login-form"
              onSubmit={handleSubmit}
              noValidate
            >
              {/* EMAIL */}

              <Input
                id="login-email"
                name="email"
                label="Work email"
                type="email"
                placeholder="name@company.com"
                autoComplete="email"
                inputMode="email"
                leftIcon={
                  <Mail
                    size={19}
                    aria-hidden="true"
                  />
                }
                value={email}
                error={errors.email}
                disabled={isLoading}
                onChange={(event) => {
                  setEmail(
                    event.target.value,
                  );

                  if (errors.email) {
                    setErrors(
                      (
                        currentErrors,
                      ) => ({
                        ...currentErrors,
                        email: undefined,
                      }),
                    );
                  }
                }}
                required
              />

              {/* PASSWORD */}

              <Input
                id="login-password"
                name="password"
                label="Password"
                type="password"
                placeholder="Enter your password"
                autoComplete="current-password"
                leftIcon={
                  <LockKeyhole
                    size={19}
                    aria-hidden="true"
                  />
                }
                value={password}
                error={errors.password}
                disabled={isLoading}
                onChange={(event) => {
                  setPassword(
                    event.target.value,
                  );

                  if (
                    errors.password
                  ) {
                    setErrors(
                      (
                        currentErrors,
                      ) => ({
                        ...currentErrors,
                        password:
                          undefined,
                      }),
                    );
                  }
                }}
                required
              />

              {/* OPTIONS */}

              <div className="login-form__options">
                <Checkbox
                  label="Remember me"
                  checked={rememberMe}
                  disabled={isLoading}
                  onChange={
                    setRememberMe
                  }
                />

                <Link
                  to={
                    ROUTES.AUTH
                      .FORGOT_PASSWORD
                  }
                  className="login-form__forgot"
                >
                  Forgot password?
                </Link>
              </div>

              {/* SUBMIT */}

              <Button
                type="submit"
                size="lg"
                fullWidth
                loading={isLoading}
                disabled={isLoading}
                rightIcon={
                  <ArrowRight
                    size={19}
                    aria-hidden="true"
                  />
                }
              >
                Sign in securely
              </Button>
            </form>

            {/* ===============================================
                REGISTER
            =============================================== */}

            <div className="login-divider">
              <span />

              <p>
                New to SmartTap?
              </p>

              <span />
            </div>

            <p className="login-register">
              Create your AiGONIC-powered
              workspace and start building
              smarter professional
              connections.
            </p>

            <Link
              to={
                ROUTES.AUTH.REGISTER
              }
              className="login-create-account"
            >
              Create your SmartTap account

              <ArrowRight
                size={17}
                aria-hidden="true"
              />
            </Link>

            {/* ===============================================
                SECURITY
            =============================================== */}

            <div className="login-security-note">
              <ShieldCheck
                size={17}
                aria-hidden="true"
              />

              <span>
                Protected by enterprise-grade
                security from AiGONIC
                Innovations Pvt. Ltd.
              </span>
            </div>
          </div>
        </section>
      </section>
    </main>
  );
}