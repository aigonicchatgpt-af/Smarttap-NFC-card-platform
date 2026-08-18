import { useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BrainCircuit,
  CheckCircle2,
  Clock3,
  KeyRound,
  LockKeyhole,
  Mail,
  ScanFace,
  ShieldCheck,
  Sparkles,
  Wifi,
  Zap,
} from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { ROUTES } from "../../constants/routes";

import "./ForgotPasswordPage.css";

type ForgotPasswordErrors = {
  email?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ForgotPasswordPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [errors, setErrors] =
    useState<ForgotPasswordErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isRequestComplete, setIsRequestComplete] =
    useState(false);

  const normalizedEmail = useMemo(
    () => email.trim().toLowerCase(),
    [email],
  );

  const validateForm = (): boolean => {
    const nextErrors: ForgotPasswordErrors = {};

    if (!normalizedEmail) {
      nextErrors.email =
        "Your registered work email is required.";
    } else if (!EMAIL_PATTERN.test(normalizedEmail)) {
      nextErrors.email =
        "Enter a valid business email address.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!validateForm()) {
      toast.error(
        "Please enter a valid registered email.",
      );
      return;
    }

    setIsLoading(true);

    try {
      /*
       * Backend integration point:
       *
       * await authService.requestPasswordReset({
       *   email: normalizedEmail,
       * });
       */

      await new Promise((resolve) => {
        window.setTimeout(resolve, 1400);
      });

      window.sessionStorage.setItem(
        "smarttap.passwordRecovery",
        JSON.stringify({
          email: normalizedEmail,
          requestedAt: new Date().toISOString(),
        }),
      );

      setIsRequestComplete(true);

      toast.success(
        "Secure verification code sent successfully.",
      );
    } catch (error) {
      console.error(
        "SmartTap password recovery failed:",
        error,
      );

      toast.error(
        "Unable to send the verification code. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleContinueToVerification = () => {
    navigate(ROUTES.AUTH.VERIFY_OTP, {
      state: {
        email: normalizedEmail,
        purpose: "password-reset",
      },
    });
  };

  const handleUseAnotherEmail = () => {
    setIsRequestComplete(false);
    setErrors({});
  };

  return (
    <main className="forgot-password-page">
      <div
        className="forgot-password-page__ambient forgot-password-page__ambient--one"
        aria-hidden="true"
      />

      <div
        className="forgot-password-page__ambient forgot-password-page__ambient--two"
        aria-hidden="true"
      />

      <section
        className="forgot-password-shell"
        aria-label="Recover your SmartTap account"
      >
        <aside className="forgot-password-showcase">
          <div
            className="forgot-password-showcase__grid"
            aria-hidden="true"
          />

          <div
            className="forgot-password-showcase__glow"
            aria-hidden="true"
          />

          <div
            className="forgot-password-showcase__orbit"
            aria-hidden="true"
          >
            <span className="forgot-password-showcase__orbit-line forgot-password-showcase__orbit-line--one" />
            <span className="forgot-password-showcase__orbit-line forgot-password-showcase__orbit-line--two" />

            <div className="forgot-password-floating-icon forgot-password-floating-icon--mail">
              <Mail size={21} />
            </div>

            <div className="forgot-password-floating-icon forgot-password-floating-icon--key">
              <KeyRound size={20} />
            </div>

            <div className="forgot-password-floating-icon forgot-password-floating-icon--shield">
              <ShieldCheck size={20} />
            </div>
          </div>

          <header className="forgot-password-brand">
            <div className="forgot-password-brand__mark">
              <Wifi
                size={24}
                strokeWidth={2.8}
                aria-hidden="true"
              />
            </div>

            <div className="forgot-password-brand__content">
              <strong>SmartTap</strong>

              <span>
                Powered by AiGONIC Innovations Pvt. Ltd.
              </span>
            </div>
          </header>

          <div className="forgot-password-showcase__content">
            <div className="forgot-password-eyebrow">
              <Sparkles
                size={16}
                aria-hidden="true"
              />

              <span>
                Intelligent account recovery
              </span>
            </div>

            <h1>
              Secure your access.
              <span>Continue without interruption.</span>
            </h1>

            <p>
              Recover your SmartTap workspace through a protected
              identity verification process designed for modern
              enterprises, professionals and high-trust business
              environments.
            </p>

            <div className="forgot-password-benefits">
              <article className="forgot-password-benefit-card">
                <div className="forgot-password-benefit-card__icon">
                  <ScanFace
                    size={21}
                    aria-hidden="true"
                  />
                </div>

                <div>
                  <strong>
                    Verified identity recovery
                  </strong>

                  <span>
                    Every recovery request follows a secure
                    verification workflow.
                  </span>
                </div>
              </article>

              <article className="forgot-password-benefit-card">
                <div className="forgot-password-benefit-card__icon">
                  <BrainCircuit
                    size={21}
                    aria-hidden="true"
                  />
                </div>

                <div>
                  <strong>
                    AiGONIC risk intelligence
                  </strong>

                  <span>
                    Suspicious recovery activity can be reviewed
                    before workspace access is restored.
                  </span>
                </div>
              </article>

              <article className="forgot-password-benefit-card">
                <div className="forgot-password-benefit-card__icon">
                  <Clock3
                    size={21}
                    aria-hidden="true"
                  />
                </div>

                <div>
                  <strong>
                    Fast secure recovery
                  </strong>

                  <span>
                    Continue your work through a guided,
                    time-sensitive verification process.
                  </span>
                </div>
              </article>
            </div>
          </div>

          <div
            className="forgot-password-security-card"
            aria-label="SmartTap recovery security status"
          >
            <div className="forgot-password-security-card__header">
              <div className="forgot-password-security-card__icon">
                <LockKeyhole
                  size={21}
                  aria-hidden="true"
                />
              </div>

              <div>
                <strong>
                  AiGONIC Recovery Shield
                </strong>

                <span>
                  Enterprise protection active
                </span>
              </div>

              <span className="forgot-password-security-card__status" />
            </div>

            <div
              className="forgot-password-security-card__scanner"
              aria-hidden="true"
            >
              <span />
            </div>

            <div className="forgot-password-security-card__footer">
              <div>
                <BadgeCheck
                  size={15}
                  aria-hidden="true"
                />

                Identity verification
              </div>

              <div>
                <Zap
                  size={15}
                  aria-hidden="true"
                />

                Smart protection
              </div>
            </div>
          </div>

          <footer className="forgot-password-showcase__footer">
            <span>
              © 2026 AiGONIC Innovations Pvt. Ltd.
            </span>

            <span>
              Private • Protected • Intelligent
            </span>
          </footer>
        </aside>

        <section className="forgot-password-form-panel">
          <div className="forgot-password-form-panel__decorations">
            <span />
            <span />
            <span />
          </div>

          <div className="forgot-password-form-panel__mobile-brand">
            <div className="forgot-password-brand__mark">
              <Wifi
                size={22}
                strokeWidth={2.8}
                aria-hidden="true"
              />
            </div>

            <div className="forgot-password-mobile-brand__content">
              <strong>SmartTap</strong>

              <span>
                Powered by AiGONIC Innovations Pvt. Ltd.
              </span>
            </div>
          </div>

          <div className="forgot-password-form-wrapper animate-fade-up">
            <Link
              to={ROUTES.AUTH.LOGIN}
              className="forgot-password-back-link"
            >
              <ArrowLeft
                size={17}
                aria-hidden="true"
              />

              Back to secure login
            </Link>

            {!isRequestComplete ? (
              <>
                <div className="forgot-password-form-heading">
                  <span className="forgot-password-form-heading__badge">
                    Secure recovery
                  </span>

                  <h2>
                    Recover your intelligent workspace
                  </h2>

                  <p>
                    Enter the registered work email connected to
                    your SmartTap account. We will send a secure
                    verification code to continue.
                  </p>
                </div>

                <form
                  className="forgot-password-form"
                  onSubmit={handleSubmit}
                  noValidate
                >
                  <Input
                    id="forgot-password-email"
                    name="email"
                    label="Registered work email"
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
                      setEmail(event.target.value);

                      if (errors.email) {
                        setErrors({});
                      }
                    }}
                    required
                  />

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
                    Send secure verification code
                  </Button>
                </form>

                <div className="forgot-password-process">
                  <article>
                    <span>01</span>

                    <div>
                      <strong>
                        Enter your registered email
                      </strong>

                      <p>
                        We securely identify the workspace linked
                        to your account.
                      </p>
                    </div>
                  </article>

                  <article>
                    <span>02</span>

                    <div>
                      <strong>
                        Verify your identity
                      </strong>

                      <p>
                        Enter the time-sensitive code delivered to
                        your registered email.
                      </p>
                    </div>
                  </article>

                  <article>
                    <span>03</span>

                    <div>
                      <strong>
                        Create a new password
                      </strong>

                      <p>
                        Restore access using a new secure account
                        password.
                      </p>
                    </div>
                  </article>
                </div>
              </>
            ) : (
              <div
                className="forgot-password-success"
                aria-live="polite"
              >
                <div className="forgot-password-success__visual">
                  <div className="forgot-password-success__rings">
                    <span />
                    <span />
                    <span />
                  </div>

                  <div className="forgot-password-success__icon">
                    <CheckCircle2
                      size={37}
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <span className="forgot-password-form-heading__badge">
                  Verification sent
                </span>

                <h2>
                  Check your secure inbox
                </h2>

                <p>
                  We sent a time-sensitive verification code to
                  the registered email below.
                </p>

                <strong className="forgot-password-success__email">
                  {normalizedEmail}
                </strong>

                <div className="forgot-password-success__notice">
                  <ShieldCheck
                    size={19}
                    aria-hidden="true"
                  />

                  <span>
                    For your security, never share your
                    verification code with anyone.
                  </span>
                </div>

                <Button
                  type="button"
                  size="lg"
                  fullWidth
                  rightIcon={
                    <ArrowRight
                      size={19}
                      aria-hidden="true"
                    />
                  }
                  onClick={
                    handleContinueToVerification
                  }
                >
                  Continue to verification
                </Button>

                <button
                  type="button"
                  className="forgot-password-success__change-email"
                  onClick={handleUseAnotherEmail}
                >
                  Use another email address
                </button>
              </div>
            )}

            <div className="forgot-password-divider">
              <span />

              <p>
                Remembered your password?
              </p>

              <span />
            </div>

            <Link
              to={ROUTES.AUTH.LOGIN}
              className="forgot-password-login-link"
            >
              Return to SmartTap login

              <ArrowRight
                size={17}
                aria-hidden="true"
              />
            </Link>

            <div className="forgot-password-trust-note">
              <ShieldCheck
                size={17}
                aria-hidden="true"
              />

              <span>
                Your account recovery request is protected by
                AiGONIC enterprise-grade security.
              </span>
            </div>
          </div>
        </section>
      </section>
    </main>
  );
}
