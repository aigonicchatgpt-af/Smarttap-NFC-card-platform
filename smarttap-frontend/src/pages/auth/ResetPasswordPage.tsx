import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BrainCircuit,
  CheckCircle2,
  KeyRound,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  Wifi,
  Zap,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { ROUTES } from "../../constants/routes";

import "./ResetPasswordPage.css";

type ResetPasswordLocationState = {
  email?: string;
  verificationToken?: string;
};

type ResetPasswordErrors = {
  password?: string;
  confirmPassword?: string;
};

type PasswordRequirement = {
  label: string;
  isValid: boolean;
};

function maskEmail(email: string): string {
  const [localPart = "", domain = ""] = email.split("@");

  if (!localPart || !domain) {
    return email || "your verified email";
  }

  const visiblePart =
    localPart.length <= 2
      ? localPart.slice(0, 1)
      : localPart.slice(0, 2);

  return `${visiblePart}${"*".repeat(
    Math.max(localPart.length - visiblePart.length, 3),
  )}@${domain}`;
}

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const locationState =
    (location.state as ResetPasswordLocationState | null) ?? null;

  const storedRecovery = useMemo(() => {
    try {
      const storedValue = window.sessionStorage.getItem(
        "smarttap.passwordRecovery",
      );

      return storedValue
        ? (JSON.parse(storedValue) as { email?: string })
        : null;
    } catch {
      return null;
    }
  }, []);

  const email =
    locationState?.email ??
    storedRecovery?.email ??
    "your verified email";

  const maskedEmail = maskEmail(email);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<ResetPasswordErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isPasswordUpdated, setIsPasswordUpdated] =
    useState(false);

  const passwordRequirements: PasswordRequirement[] = [
    {
      label: "Minimum 8 characters",
      isValid: password.length >= 8,
    },
    {
      label: "One uppercase letter",
      isValid: /[A-Z]/.test(password),
    },
    {
      label: "One lowercase letter",
      isValid: /[a-z]/.test(password),
    },
    {
      label: "One number",
      isValid: /\d/.test(password),
    },
    {
      label: "One special character",
      isValid: /[^A-Za-z0-9]/.test(password),
    },
  ];

  const passwordStrength = passwordRequirements.filter(
    (requirement) => requirement.isValid,
  ).length;

  const passwordStrengthLabel = useMemo(() => {
    if (passwordStrength === 0) {
      return "Not started";
    }

    if (passwordStrength <= 2) {
      return "Weak";
    }

    if (passwordStrength === 3) {
      return "Fair";
    }

    if (passwordStrength === 4) {
      return "Good";
    }

    return "Strong";
  }, [passwordStrength]);

  const validateForm = (): boolean => {
    const nextErrors: ResetPasswordErrors = {};

    const allRequirementsPassed =
      passwordRequirements.every(
        (requirement) => requirement.isValid,
      );

    if (!password) {
      nextErrors.password =
        "Please create a new secure password.";
    } else if (!allRequirementsPassed) {
      nextErrors.password =
        "Your password does not meet all security requirements.";
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword =
        "Please confirm your new password.";
    } else if (password !== confirmPassword) {
      nextErrors.confirmPassword =
        "The passwords do not match.";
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
        "Please review the password requirements.",
      );
      return;
    }

    setIsLoading(true);

    try {
      /*
       * Backend integration point:
       *
       * await authService.resetPassword({
       *   email,
       *   verificationToken:
       *     locationState?.verificationToken,
       *   newPassword: password,
       * });
       */

      await new Promise((resolve) => {
        window.setTimeout(resolve, 1500);
      });

      window.sessionStorage.removeItem(
        "smarttap.passwordRecovery",
      );

      setIsPasswordUpdated(true);

      toast.success(
        "Your SmartTap password has been updated securely.",
      );
    } catch (error) {
      console.error(
        "SmartTap password reset failed:",
        error,
      );

      toast.error(
        "Unable to update your password. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleContinueToLogin = () => {
    navigate(ROUTES.AUTH.LOGIN, {
      replace: true,
    });
  };

  return (
    <main className="reset-password-page">
      <div
        className="reset-password-page__ambient reset-password-page__ambient--one"
        aria-hidden="true"
      />

      <div
        className="reset-password-page__ambient reset-password-page__ambient--two"
        aria-hidden="true"
      />

      <section
        className="reset-password-shell"
        aria-label="Create a new SmartTap password"
      >
        <aside className="reset-password-showcase">
          <div
            className="reset-password-showcase__grid"
            aria-hidden="true"
          />

          <div
            className="reset-password-showcase__glow"
            aria-hidden="true"
          />

          <header className="reset-password-brand">
            <div className="reset-password-brand__mark">
              <Wifi
                size={24}
                strokeWidth={2.8}
                aria-hidden="true"
              />
            </div>

            <div className="reset-password-brand__content">
              <strong>SmartTap</strong>

              <span>
                Powered by AiGONIC Innovations Pvt. Ltd.
              </span>
            </div>
          </header>

          <div className="reset-password-showcase__content">
            <div className="reset-password-eyebrow">
              <Sparkles size={16} aria-hidden="true" />

              <span>
                Intelligent credential protection
              </span>
            </div>

            <h1>
              Create stronger access.
              <span>Protect every possibility.</span>
            </h1>

            <p>
              Set a secure new password for your SmartTap
              workspace and continue with enterprise-grade
              protection, intelligent access controls and
              AiGONIC-powered account security.
            </p>

            <div className="reset-password-benefits">
              <article className="reset-password-benefit-card">
                <div className="reset-password-benefit-card__icon">
                  <KeyRound size={21} aria-hidden="true" />
                </div>

                <div>
                  <strong>Advanced password protection</strong>

                  <span>
                    Strong credential rules help protect your
                    workspace from unauthorized access.
                  </span>
                </div>
              </article>

              <article className="reset-password-benefit-card">
                <div className="reset-password-benefit-card__icon">
                  <ShieldCheck size={21} aria-hidden="true" />
                </div>

                <div>
                  <strong>Verified recovery session</strong>

                  <span>
                    Your identity verification is securely linked
                    to this password reset request.
                  </span>
                </div>
              </article>

              <article className="reset-password-benefit-card">
                <div className="reset-password-benefit-card__icon">
                  <BrainCircuit size={21} aria-hidden="true" />
                </div>

                <div>
                  <strong>AiGONIC security intelligence</strong>

                  <span>
                    Intelligent safeguards help monitor unusual
                    credential recovery activity.
                  </span>
                </div>
              </article>
            </div>
          </div>

          <div
            className="reset-password-security-card"
            aria-label="SmartTap password security status"
          >
            <div className="reset-password-security-card__header">
              <div className="reset-password-security-card__icon">
                <LockKeyhole size={21} aria-hidden="true" />
              </div>

              <div>
                <strong>SmartTap Credential Shield</strong>

                <span>Secure password session active</span>
              </div>

              <span className="reset-password-security-card__status" />
            </div>

            <div
              className="reset-password-security-card__meter"
              aria-hidden="true"
            >
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>

            <div className="reset-password-security-card__footer">
              <div>
                <BadgeCheck size={15} aria-hidden="true" />

                Identity verified
              </div>

              <div>
                <Zap size={15} aria-hidden="true" />

                Protection active
              </div>
            </div>
          </div>

          <footer className="reset-password-showcase__footer">
            <span>
              © 2026 AiGONIC Innovations Pvt. Ltd.
            </span>

            <span>
              Strong • Secure • Intelligent
            </span>
          </footer>
        </aside>

        <section className="reset-password-form-panel">
          <div className="reset-password-form-panel__decorations">
            <span />
            <span />
            <span />
          </div>

          <div className="reset-password-form-panel__mobile-brand">
            <div className="reset-password-brand__mark">
              <Wifi
                size={22}
                strokeWidth={2.8}
                aria-hidden="true"
              />
            </div>

            <div className="reset-password-mobile-brand__content">
              <strong>SmartTap</strong>

              <span>
                Powered by AiGONIC Innovations Pvt. Ltd.
              </span>
            </div>
          </div>

          <div className="reset-password-form-wrapper animate-fade-up">
            <Link
              to={ROUTES.AUTH.LOGIN}
              className="reset-password-back-link"
            >
              <ArrowLeft size={17} aria-hidden="true" />

              Back to secure login
            </Link>

            {!isPasswordUpdated ? (
              <>
                <div className="reset-password-form-heading">
                  <span className="reset-password-form-heading__badge">
                    Create new password
                  </span>

                  <h2>
                    Secure your intelligent workspace
                  </h2>

                  <p>
                    Create a strong new password for the verified
                    SmartTap account below.
                  </p>

                  <strong className="reset-password-email">
                    <ShieldCheck size={17} aria-hidden="true" />

                    {maskedEmail}
                  </strong>
                </div>

                <form
                  className="reset-password-form"
                  onSubmit={handleSubmit}
                  noValidate
                >
                  <Input
                    id="reset-password"
                    name="password"
                    label="New password"
                    type="password"
                    placeholder="Create a strong new password"
                    autoComplete="new-password"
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
                      setPassword(event.target.value);

                      if (errors.password) {
                        setErrors((currentErrors) => ({
                          ...currentErrors,
                          password: undefined,
                        }));
                      }
                    }}
                    required
                  />

                  <Input
                    id="reset-confirm-password"
                    name="confirmPassword"
                    label="Confirm new password"
                    type="password"
                    placeholder="Repeat your new password"
                    autoComplete="new-password"
                    leftIcon={
                      <KeyRound
                        size={19}
                        aria-hidden="true"
                      />
                    }
                    value={confirmPassword}
                    error={errors.confirmPassword}
                    disabled={isLoading}
                    onChange={(event) => {
                      setConfirmPassword(event.target.value);

                      if (errors.confirmPassword) {
                        setErrors((currentErrors) => ({
                          ...currentErrors,
                          confirmPassword: undefined,
                        }));
                      }
                    }}
                    required
                  />

                  <div
                    className="reset-password-strength"
                    aria-live="polite"
                  >
                    <div className="reset-password-strength__header">
                      <span>Password strength</span>

                      <strong>
                        {passwordStrengthLabel}
                      </strong>
                    </div>

                    <div className="reset-password-strength__bars">
                      {[1, 2, 3, 4, 5].map((bar) => (
                        <span
                          key={bar}
                          className={
                            bar <= passwordStrength
                              ? "is-active"
                              : ""
                          }
                        />
                      ))}
                    </div>

                    <div className="reset-password-requirements">
                      {passwordRequirements.map(
                        (requirement) => (
                          <span
                            key={requirement.label}
                            className={
                              requirement.isValid
                                ? "is-valid"
                                : ""
                            }
                          >
                            <CheckCircle2
                              size={15}
                              aria-hidden="true"
                            />

                            {requirement.label}
                          </span>
                        ),
                      )}
                    </div>
                  </div>

                  <div className="reset-password-session-note">
                    <ShieldCheck
                      size={18}
                      aria-hidden="true"
                    />

                    <div>
                      <strong>
                        Verified password reset session
                      </strong>

                      <span>
                        This secure session is linked to your
                        completed identity verification.
                      </span>
                    </div>
                  </div>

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
                    Update password securely
                  </Button>
                </form>

                <div className="reset-password-trust-note">
                  <ShieldCheck
                    size={17}
                    aria-hidden="true"
                  />

                  <span>
                    SmartTap will never ask you to share your
                    password through email, calls or messages.
                  </span>
                </div>
              </>
            ) : (
              <div
                className="reset-password-success"
                aria-live="polite"
              >
                <div className="reset-password-success__visual">
                  <div className="reset-password-success__rings">
                    <span />
                    <span />
                    <span />
                  </div>

                  <div className="reset-password-success__icon">
                    <CheckCircle2
                      size={40}
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <span className="reset-password-form-heading__badge">
                  Password updated
                </span>

                <h2>
                  Your workspace is secure again
                </h2>

                <p>
                  Your SmartTap password has been successfully
                  updated. You can now sign in using your new
                  credentials.
                </p>

                <div className="reset-password-success__status">
                  <ShieldCheck
                    size={20}
                    aria-hidden="true"
                  />

                  <div>
                    <strong>
                      Credential update completed
                    </strong>

                    <span>
                      Your previous password is no longer valid.
                    </span>
                  </div>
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
                  onClick={handleContinueToLogin}
                >
                  Continue to SmartTap login
                </Button>
              </div>
            )}
          </div>
        </section>
      </section>
    </main>
  );
}