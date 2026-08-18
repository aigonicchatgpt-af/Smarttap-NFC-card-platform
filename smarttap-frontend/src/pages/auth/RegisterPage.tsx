import { useState, type FormEvent } from "react";

import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  BrainCircuit,
  Building2,
  CheckCircle2,
  Mail,
  ShieldCheck,
  Sparkles,
  UserRound,
  UsersRound,
  Wifi,
  Zap,
} from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "../../components/ui/Button";
import { Checkbox } from "../../components/ui/Checkbox";
import { Input } from "../../components/ui/Input";
import { ROUTES } from "../../constants/routes";
import { registerUser } from "../../services/auth/authApi";

import "./RegisterPage.css";

type RegisterFormErrors = {
  fullName?: string;
  companyName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  terms?: string;
};

type PasswordRequirement = {
  label: string;
  isValid: boolean;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function RegisterPage() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");
  const [acceptedTerms, setAcceptedTerms] =
    useState(false);
  const [errors, setErrors] =
    useState<RegisterFormErrors>({});
  const [isLoading, setIsLoading] = useState(false);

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
  ];

  const passwordStrength =
    passwordRequirements.filter(
      (requirement) => requirement.isValid,
    ).length;

  const validateForm = (): boolean => {
    const nextErrors: RegisterFormErrors = {};
    const normalizedEmail = email.trim();

    if (!fullName.trim()) {
      nextErrors.fullName = "Full name is required.";
    } else if (fullName.trim().length < 2) {
      nextErrors.fullName =
        "Enter your complete name.";
    }

    if (!companyName.trim()) {
      nextErrors.companyName =
        "Company name is required.";
    } else if (companyName.trim().length < 2) {
      nextErrors.companyName =
        "Enter a valid company name.";
    }

    if (!normalizedEmail) {
      nextErrors.email = "Work email is required.";
    } else if (!EMAIL_PATTERN.test(normalizedEmail)) {
      nextErrors.email =
        "Enter a valid business email address.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (
      !passwordRequirements.every(
        (requirement) => requirement.isValid,
      )
    ) {
      nextErrors.password =
        "Your password does not meet all requirements.";
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword =
        "Please confirm your password.";
    } else if (password !== confirmPassword) {
      nextErrors.confirmPassword =
        "Passwords do not match.";
    }

    if (!acceptedTerms) {
      nextErrors.terms =
        "You must accept the Terms and Privacy Policy.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (isLoading) {
      return;
    }

    if (!validateForm()) {
      toast.error(
        "Please review the highlighted fields.",
      );
      return;
    }

    setIsLoading(true);

    try {
      await registerUser({
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
      });

      toast.success(
        "Account created successfully. Please sign in.",
      );

      navigate(ROUTES.AUTH.LOGIN, {
        replace: true,
      });
    } catch (error) {
      console.error(
        "SmartTap registration failed:",
        error,
      );

      const message =
        error instanceof Error
          ? error.message
          : "Unable to create your SmartTap account.";

      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="register-page">
      <div
        className="register-page__ambient register-page__ambient--one"
        aria-hidden="true"
      />

      <div
        className="register-page__ambient register-page__ambient--two"
        aria-hidden="true"
      />

      <section
        className="register-shell"
        aria-label="Create a SmartTap account"
      >
        <aside className="register-showcase">
          <div
            className="register-showcase__grid"
            aria-hidden="true"
          />

          <div
            className="register-showcase__glow"
            aria-hidden="true"
          />

          <div
            className="register-showcase__spark register-showcase__spark--one"
            aria-hidden="true"
          />

          <div
            className="register-showcase__spark register-showcase__spark--two"
            aria-hidden="true"
          />

          <header className="register-brand">
            <div className="register-brand__mark">
              <Wifi
                size={24}
                strokeWidth={2.8}
                aria-hidden="true"
              />
            </div>

            <div className="register-brand__content">
              <strong>SmartTap</strong>

              <span>
                Powered by AiGONIC Innovations Pvt. Ltd.
              </span>
            </div>
          </header>

          <div className="register-showcase__content">
            <div className="register-eyebrow">
              <Sparkles
                size={16}
                aria-hidden="true"
              />

              <span>
                Launch your intelligent business workspace
              </span>
            </div>

            <h1>
              Build smarter
              <span>business connections.</span>
            </h1>

            <p>
              Create your SmartTap organization, launch premium
              digital identities and manage customers, leads,
              NFC interactions, QR engagement and AI-powered
              business intelligence from one secure platform.
            </p>

            <div className="register-journey">
              <article className="register-journey__item">
                <span className="register-journey__number">
                  01
                </span>

                <div className="register-journey__icon">
                  <Building2
                    size={20}
                    aria-hidden="true"
                  />
                </div>

                <div>
                  <strong>
                    Create your organization
                  </strong>

                  <span>
                    Set up a professional company workspace
                    designed for modern teams.
                  </span>
                </div>
              </article>

              <article className="register-journey__item">
                <span className="register-journey__number">
                  02
                </span>

                <div className="register-journey__icon">
                  <BadgeCheck
                    size={20}
                    aria-hidden="true"
                  />
                </div>

                <div>
                  <strong>
                    Launch digital identities
                  </strong>

                  <span>
                    Build premium NFC and QR-powered profiles
                    for your people and brand.
                  </span>
                </div>
              </article>

              <article className="register-journey__item">
                <span className="register-journey__number">
                  03
                </span>

                <div className="register-journey__icon">
                  <BrainCircuit
                    size={20}
                    aria-hidden="true"
                  />
                </div>

                <div>
                  <strong>
                    Grow with AI intelligence
                  </strong>

                  <span>
                    Convert customer activity into smarter
                    actions, insights and opportunities.
                  </span>
                </div>
              </article>
            </div>
          </div>

          <div
            className="register-ai-card"
            aria-label="AiGONIC workspace readiness"
          >
            <div className="register-ai-card__header">
              <div className="register-ai-card__logo">
                <Zap
                  size={18}
                  aria-hidden="true"
                />
              </div>

              <div>
                <strong>
                  AiGONIC AI Workspace
                </strong>

                <span>
                  Enterprise setup ready
                </span>
              </div>

              <span className="register-ai-card__status" />
            </div>

            <div className="register-ai-card__progress">
              <span />
            </div>

            <div className="register-ai-card__stats">
              <div>
                <strong>AI</strong>
                <span>Enabled</span>
              </div>

              <div>
                <strong>NFC</strong>
                <span>Ready</span>
              </div>

              <div>
                <strong>CRM</strong>
                <span>Connected</span>
              </div>
            </div>
          </div>

          <footer className="register-showcase__footer">
            <span>
              © 2026 AiGONIC Innovations Pvt. Ltd.
            </span>

            <span>
              AI First • Future Ready • Trusted
            </span>
          </footer>
        </aside>

        <section className="register-form-panel">
          <div className="register-form-panel__mobile-brand">
            <div className="register-brand__mark">
              <Wifi
                size={22}
                strokeWidth={2.8}
                aria-hidden="true"
              />
            </div>

            <div className="register-mobile-brand__content">
              <strong>SmartTap</strong>

              <span>
                Powered by AiGONIC Innovations Pvt. Ltd.
              </span>
            </div>
          </div>

          <div className="register-form-wrapper animate-fade-up">
            <div className="register-form-heading">
              <span className="register-form-heading__badge">
                Start your journey
              </span>

              <h2>
                Create your intelligent workspace
              </h2>

              <p>
                Set up your SmartTap organization and begin
                building smarter professional relationships with
                AiGONIC-powered business tools.
              </p>
            </div>

            <form
              className="register-form"
              onSubmit={handleSubmit}
              noValidate
            >
              <div className="register-form__row">
                <Input
                  id="register-full-name"
                  name="fullName"
                  label="Full name"
                  type="text"
                  placeholder="Your full name"
                  autoComplete="name"
                  leftIcon={
                    <UserRound
                      size={19}
                      aria-hidden="true"
                    />
                  }
                  value={fullName}
                  error={errors.fullName}
                  disabled={isLoading}
                  onChange={(event) => {
                    setFullName(event.target.value);

                    if (errors.fullName) {
                      setErrors((currentErrors) => ({
                        ...currentErrors,
                        fullName: undefined,
                      }));
                    }
                  }}
                  required
                />

                <Input
                  id="register-company"
                  name="companyName"
                  label="Company name"
                  type="text"
                  placeholder="Your company"
                  autoComplete="organization"
                  leftIcon={
                    <Building2
                      size={19}
                      aria-hidden="true"
                    />
                  }
                  value={companyName}
                  error={errors.companyName}
                  disabled={isLoading}
                  onChange={(event) => {
                    setCompanyName(event.target.value);

                    if (errors.companyName) {
                      setErrors((currentErrors) => ({
                        ...currentErrors,
                        companyName: undefined,
                      }));
                    }
                  }}
                  required
                />
              </div>

              <Input
                id="register-email"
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
                  setEmail(event.target.value);

                  if (errors.email) {
                    setErrors((currentErrors) => ({
                      ...currentErrors,
                      email: undefined,
                    }));
                  }
                }}
                required
              />

              <div className="register-form__row">
                <Input
                  id="register-password"
                  name="password"
                  label="Password"
                  type="password"
                  placeholder="Create a strong password"
                  autoComplete="new-password"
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
                  id="register-confirm-password"
                  name="confirmPassword"
                  label="Confirm password"
                  type="password"
                  placeholder="Repeat your password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  error={errors.confirmPassword}
                  disabled={isLoading}
                  onChange={(event) => {
                    setConfirmPassword(
                      event.target.value,
                    );

                    if (errors.confirmPassword) {
                      setErrors((currentErrors) => ({
                        ...currentErrors,
                        confirmPassword: undefined,
                      }));
                    }
                  }}
                  required
                />
              </div>

              <div
                className="register-password-strength"
                aria-live="polite"
              >
                <div className="register-password-strength__header">
                  <span>Password strength</span>

                  <strong>
                    {passwordStrength === 0 && "Not started"}
                    {passwordStrength === 1 && "Weak"}
                    {passwordStrength === 2 && "Fair"}
                    {passwordStrength === 3 && "Good"}
                    {passwordStrength === 4 && "Strong"}
                  </strong>
                </div>

                <div className="register-password-strength__bars">
                  {[1, 2, 3, 4].map((bar) => (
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

                <div className="register-password-requirements">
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
                          size={14}
                          aria-hidden="true"
                        />

                        {requirement.label}
                      </span>
                    ),
                  )}
                </div>
              </div>

              <div className="register-terms">
                <Checkbox
                  checked={acceptedTerms}
                  disabled={isLoading}
                  onChange={(checked) => {
                    setAcceptedTerms(checked);

                    if (errors.terms) {
                      setErrors((currentErrors) => ({
                        ...currentErrors,
                        terms: undefined,
                      }));
                    }
                  }}
                  label={
                    <span>
                      I agree to the{" "}
                      <button
                        type="button"
                        className="register-inline-link"
                      >
                        Terms of Service
                      </button>{" "}
                      and{" "}
                      <button
                        type="button"
                        className="register-inline-link"
                      >
                        Privacy Policy
                      </button>
                    </span>
                  }
                />

                {errors.terms && (
                  <p
                    className="register-terms__error"
                    role="alert"
                  >
                    {errors.terms}
                  </p>
                )}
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
                Create my SmartTap workspace
              </Button>
            </form>

            <div className="register-trust-strip">
              <div>
                <ShieldCheck
                  size={18}
                  aria-hidden="true"
                />

                <span>Enterprise security</span>
              </div>

              <div>
                <UsersRound
                  size={18}
                  aria-hidden="true"
                />

                <span>Team ready</span>
              </div>

              <div>
                <BrainCircuit
                  size={18}
                  aria-hidden="true"
                />

                <span>AI enabled</span>
              </div>
            </div>

            <div className="register-login">
              <span>
                Already have a SmartTap account?
              </span>

              <Link to={ROUTES.AUTH.LOGIN}>
                Sign in
                <ArrowRight
                  size={16}
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </section>
      </section>
    </main>
  );
}