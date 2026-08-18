import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BrainCircuit,
  CheckCircle2,
  Clock3,
  KeyRound,
  LockKeyhole,
  MailCheck,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TimerReset,
  Wifi,
  Zap,
} from "lucide-react";
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";
import toast from "react-hot-toast";

import { Button } from "../../components/ui/Button";
import { ROUTES } from "../../constants/routes";

import "./OtpVerificationPage.css";

const OTP_LENGTH = 6;
const INITIAL_TIMER_SECONDS = 60;

type OtpLocationState = {
  email?: string;
  purpose?: "registration" | "password-reset";
};

function maskEmail(email: string): string {
  const [localPart = "", domain = ""] =
    email.split("@");

  if (!localPart || !domain) {
    return email || "your registered email";
  }

  const visibleCharacters =
    localPart.length <= 2
      ? localPart.slice(0, 1)
      : localPart.slice(0, 2);

  return `${visibleCharacters}${"*".repeat(
    Math.max(
      localPart.length - visibleCharacters.length,
      3,
    ),
  )}@${domain}`;
}

function formatTimer(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(
    2,
    "0",
  )}:${String(seconds).padStart(2, "0")}`;
}

export function OtpVerificationPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const locationState =
    (location.state as OtpLocationState | null) ??
    null;

  const inputRefs = useRef<
    Array<HTMLInputElement | null>
  >([]);

  const [otp, setOtp] = useState<string[]>(
    Array.from(
      { length: OTP_LENGTH },
      () => "",
    ),
  );

  const [
    secondsRemaining,
    setSecondsRemaining,
  ] = useState(INITIAL_TIMER_SECONDS);

  const [isVerifying, setIsVerifying] =
    useState(false);

  const [isResending, setIsResending] =
    useState(false);

  const [isVerified, setIsVerified] =
    useState(false);

  const [errorMessage, setErrorMessage] =
    useState("");

  const storedRegistration = useMemo(() => {
    try {
      const storedValue =
        window.sessionStorage.getItem(
          "smarttap.pendingRegistration",
        );

      return storedValue
        ? (JSON.parse(storedValue) as {
            email?: string;
          })
        : null;
    } catch {
      return null;
    }
  }, []);

  const storedRecovery = useMemo(() => {
    try {
      const storedValue =
        window.sessionStorage.getItem(
          "smarttap.passwordRecovery",
        );

      return storedValue
        ? (JSON.parse(storedValue) as {
            email?: string;
          })
        : null;
    } catch {
      return null;
    }
  }, []);

  const email =
    locationState?.email ??
    storedRecovery?.email ??
    storedRegistration?.email ??
    "your registered email";

  const purpose =
    locationState?.purpose ??
    (storedRecovery?.email
      ? "password-reset"
      : "registration");

  const maskedEmail = maskEmail(email);

  const otpValue = otp.join("");
  const isOtpComplete =
    otpValue.length === OTP_LENGTH;

  const canResend =
    secondsRemaining === 0 && !isResending;

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (
      secondsRemaining <= 0 ||
      isVerified
    ) {
      return;
    }

    const timerId = window.setInterval(() => {
      setSecondsRemaining(
        (currentSeconds) =>
          Math.max(currentSeconds - 1, 0),
      );
    }, 1000);

    return () => {
      window.clearInterval(timerId);
    };
  }, [secondsRemaining, isVerified]);

  const updateOtpDigit = (
    index: number,
    value: string,
  ) => {
    const digit = value
      .replace(/\D/g, "")
      .slice(-1);

    setErrorMessage("");

    setOtp((currentOtp) => {
      const nextOtp = [...currentOtp];
      nextOtp[index] = digit;
      return nextOtp;
    });

    if (
      digit &&
      index < OTP_LENGTH - 1
    ) {
      inputRefs.current[
        index + 1
      ]?.focus();

      inputRefs.current[
        index + 1
      ]?.select();
    }
  };

  const handleOtpKeyDown = (
    event: KeyboardEvent<HTMLInputElement>,
    index: number,
  ) => {
    if (event.key === "Backspace") {
      if (otp[index]) {
        setOtp((currentOtp) => {
          const nextOtp = [...currentOtp];
          nextOtp[index] = "";
          return nextOtp;
        });

        return;
      }

      if (index > 0) {
        inputRefs.current[
          index - 1
        ]?.focus();

        setOtp((currentOtp) => {
          const nextOtp = [...currentOtp];
          nextOtp[index - 1] = "";
          return nextOtp;
        });
      }
    }

    if (
      event.key === "ArrowLeft" &&
      index > 0
    ) {
      event.preventDefault();

      inputRefs.current[
        index - 1
      ]?.focus();
    }

    if (
      event.key === "ArrowRight" &&
      index < OTP_LENGTH - 1
    ) {
      event.preventDefault();

      inputRefs.current[
        index + 1
      ]?.focus();
    }
  };

  const handleOtpPaste = (
    event: ClipboardEvent<HTMLDivElement>,
  ) => {
    event.preventDefault();

    const pastedDigits =
      event.clipboardData
        .getData("text")
        .replace(/\D/g, "")
        .slice(0, OTP_LENGTH)
        .split("");

    if (pastedDigits.length === 0) {
      return;
    }

    const nextOtp = Array.from(
      { length: OTP_LENGTH },
      (_, index) =>
        pastedDigits[index] ?? "",
    );

    setOtp(nextOtp);
    setErrorMessage("");

    const nextFocusIndex = Math.min(
      pastedDigits.length,
      OTP_LENGTH - 1,
    );

    inputRefs.current[
      nextFocusIndex
    ]?.focus();
  };

  const handleVerify = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!isOtpComplete) {
      setErrorMessage(
        "Enter the complete 6-digit verification code.",
      );

      toast.error(
        "Please enter all six verification digits.",
      );

      return;
    }

    setIsVerifying(true);
    setErrorMessage("");

    try {
      /*
       * Backend integration point:
       *
       * await authService.verifyOtp({
       *   email,
       *   otp: otpValue,
       *   purpose,
       * });
       */

      await new Promise((resolve) => {
        window.setTimeout(resolve, 1400);
      });

      setIsVerified(true);

      toast.success(
        "Your identity has been verified securely.",
      );
    } catch (error) {
      console.error(
        "OTP verification failed:",
        error,
      );

      setErrorMessage(
        "The verification code is invalid or expired. Please try again.",
      );

      toast.error(
        "Verification failed. Check the code and try again.",
      );
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResendOtp = async () => {
    if (!canResend) {
      return;
    }

    setIsResending(true);
    setErrorMessage("");

    try {
      /*
       * Backend integration point:
       *
       * await authService.resendOtp({
       *   email,
       *   purpose,
       * });
       */

      await new Promise((resolve) => {
        window.setTimeout(resolve, 1000);
      });

      setOtp(
        Array.from(
          { length: OTP_LENGTH },
          () => "",
        ),
      );

      setSecondsRemaining(
        INITIAL_TIMER_SECONDS,
      );

      inputRefs.current[0]?.focus();

      toast.success(
        "A new verification code has been sent.",
      );
    } catch (error) {
      console.error(
        "OTP resend failed:",
        error,
      );

      toast.error(
        "Unable to resend the code. Please try again.",
      );
    } finally {
      setIsResending(false);
    }
  };

  const handleChangeEmail = () => {
    if (purpose === "password-reset") {
      navigate(
        ROUTES.AUTH.FORGOT_PASSWORD,
      );

      return;
    }

    navigate(ROUTES.AUTH.REGISTER);
  };

  const handleContinue = () => {
    if (purpose === "password-reset") {
      navigate(
        ROUTES.AUTH.RESET_PASSWORD,
        {
          replace: true,
          state: {
            email,
            verificationToken:
              "frontend-demo-token",
          },
        },
      );

      return;
    }

    navigate(ROUTES.DASHBOARD, {
      replace: true,
    });
  };

  return (
    <main className="otp-page">
      <div
        className="otp-page__ambient otp-page__ambient--one"
        aria-hidden="true"
      />

      <div
        className="otp-page__ambient otp-page__ambient--two"
        aria-hidden="true"
      />

      <section
        className="otp-shell"
        aria-label="SmartTap identity verification"
      >
        <aside className="otp-showcase">
          <div
            className="otp-showcase__grid"
            aria-hidden="true"
          />

          <div
            className="otp-showcase__glow"
            aria-hidden="true"
          />

          <header className="otp-brand">
            <div className="otp-brand__mark">
              <Wifi
                size={24}
                strokeWidth={2.8}
                aria-hidden="true"
              />
            </div>

            <div className="otp-brand__content">
              <strong>SmartTap</strong>

              <span>
                Powered by AiGONIC Innovations
                Pvt. Ltd.
              </span>
            </div>
          </header>

          <div className="otp-showcase__content">
            <div className="otp-eyebrow">
              <Sparkles
                size={16}
                aria-hidden="true"
              />

              <span>
                Intelligent identity
                verification
              </span>
            </div>

            <h1>
              Verify securely.
              <span>
                Continue confidently.
              </span>
            </h1>

            <p>
              Protect your SmartTap workspace
              through a time-sensitive
              verification process powered by
              AiGONIC enterprise security and
              intelligent access controls.
            </p>

            <div className="otp-security-features">
              <article className="otp-security-feature">
                <div className="otp-security-feature__icon">
                  <TimerReset
                    size={21}
                    aria-hidden="true"
                  />
                </div>

                <div>
                  <strong>
                    Time-sensitive verification
                  </strong>

                  <span>
                    Verification codes
                    automatically expire to
                    protect your account.
                  </span>
                </div>
              </article>

              <article className="otp-security-feature">
                <div className="otp-security-feature__icon">
                  <ShieldCheck
                    size={21}
                    aria-hidden="true"
                  />
                </div>

                <div>
                  <strong>
                    Enterprise access security
                  </strong>

                  <span>
                    Every verification request
                    is protected using secure
                    identity controls.
                  </span>
                </div>
              </article>

              <article className="otp-security-feature">
                <div className="otp-security-feature__icon">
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
                    Intelligent safeguards help
                    detect unusual verification
                    activity.
                  </span>
                </div>
              </article>
            </div>
          </div>

          <div
            className="otp-shield-visual"
            aria-hidden="true"
          >
            <div className="otp-shield-visual__orbit otp-shield-visual__orbit--one" />

            <div className="otp-shield-visual__orbit otp-shield-visual__orbit--two" />

            <div className="otp-shield-visual__core">
              <ShieldCheck size={44} />
            </div>

            <div className="otp-shield-visual__badge otp-shield-visual__badge--one">
              <KeyRound size={18} />
            </div>

            <div className="otp-shield-visual__badge otp-shield-visual__badge--two">
              <LockKeyhole size={18} />
            </div>

            <div className="otp-shield-visual__badge otp-shield-visual__badge--three">
              <BadgeCheck size={18} />
            </div>
          </div>

          <div className="otp-trust-card">
            <div className="otp-trust-card__header">
              <div className="otp-trust-card__icon">
                <Zap
                  size={19}
                  aria-hidden="true"
                />
              </div>

              <div>
                <strong>
                  AiGONIC Verification Engine
                </strong>

                <span>
                  Identity protection active
                </span>
              </div>

              <span className="otp-trust-card__status" />
            </div>

            <div
              className="otp-trust-card__activity"
              aria-hidden="true"
            >
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>

            <div className="otp-trust-card__footer">
              <span>
                Encrypted verification channel
              </span>

              <LockKeyhole
                size={16}
                aria-hidden="true"
              />
            </div>
          </div>

          <footer className="otp-showcase__footer">
            <span>
              © 2026 AiGONIC Innovations Pvt.
              Ltd.
            </span>

            <span>
              Verified • Protected • Trusted
            </span>
          </footer>
        </aside>

        <section className="otp-form-panel">
          <div className="otp-form-panel__decorations">
            <span />
            <span />
            <span />
          </div>

          <div className="otp-form-panel__mobile-brand">
            <div className="otp-brand__mark">
              <Wifi
                size={22}
                strokeWidth={2.8}
                aria-hidden="true"
              />
            </div>

            <div className="otp-mobile-brand__content">
              <strong>SmartTap</strong>

              <span>
                Powered by AiGONIC Innovations
                Pvt. Ltd.
              </span>
            </div>
          </div>

          <div className="otp-form-wrapper animate-fade-up">
            <Link
              to={
                purpose === "password-reset"
                  ? ROUTES.AUTH
                      .FORGOT_PASSWORD
                  : ROUTES.AUTH.REGISTER
              }
              className="otp-back-link"
            >
              <ArrowLeft
                size={17}
                aria-hidden="true"
              />

              Go back
            </Link>

            {!isVerified ? (
              <>
                <div className="otp-form-heading">
                  <span className="otp-form-heading__badge">
                    Verify your identity
                  </span>

                  <h2>
                    Enter your secure
                    verification code
                  </h2>

                  <p>
                    We sent a 6-digit
                    verification code to:
                  </p>

                  <strong className="otp-email">
                    <MailCheck
                      size={17}
                      aria-hidden="true"
                    />

                    {maskedEmail}
                  </strong>
                </div>

                <form
                  className="otp-form"
                  onSubmit={handleVerify}
                  noValidate
                >
                  <div
                    className={`otp-input-group ${
                      errorMessage
                        ? "has-error"
                        : ""
                    }`}
                    onPaste={handleOtpPaste}
                    aria-label="Six digit verification code"
                  >
                    {otp.map(
                      (digit, index) => (
                        <input
                          key={index}
                          ref={(element) => {
                            inputRefs.current[
                              index
                            ] = element;
                          }}
                          className={
                            digit
                              ? "has-value"
                              : ""
                          }
                          type="text"
                          inputMode="numeric"
                          autoComplete={
                            index === 0
                              ? "one-time-code"
                              : "off"
                          }
                          maxLength={1}
                          value={digit}
                          aria-label={`Verification digit ${
                            index + 1
                          }`}
                          disabled={
                            isVerifying
                          }
                          onChange={(event) => {
                            updateOtpDigit(
                              index,
                              event.target
                                .value,
                            );
                          }}
                          onKeyDown={(event) => {
                            handleOtpKeyDown(
                              event,
                              index,
                            );
                          }}
                          onFocus={(event) => {
                            event.currentTarget.select();
                          }}
                        />
                      ),
                    )}
                  </div>

                  {errorMessage && (
                    <p
                      className="otp-error-message"
                      role="alert"
                    >
                      {errorMessage}
                    </p>
                  )}

                  <div className="otp-expiry-card">
                    <div>
                      <Clock3
                        size={18}
                        aria-hidden="true"
                      />

                      <span>
                        {secondsRemaining > 0
                          ? "Code expires in"
                          : "Verification code expired"}
                      </span>
                    </div>

                    <strong>
                      {formatTimer(
                        secondsRemaining,
                      )}
                    </strong>
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    fullWidth
                    loading={isVerifying}
                    disabled={
                      !isOtpComplete ||
                      isVerifying
                    }
                    rightIcon={
                      <ArrowRight
                        size={19}
                        aria-hidden="true"
                      />
                    }
                  >
                    Verify and continue
                  </Button>
                </form>

                <div className="otp-resend-section">
                  <p>
                    Didn’t receive the
                    verification code?
                  </p>

                  <button
                    type="button"
                    className="otp-resend-button"
                    disabled={!canResend}
                    onClick={handleResendOtp}
                  >
                    <RefreshCw
                      size={16}
                      className={
                        isResending
                          ? "is-spinning"
                          : ""
                      }
                      aria-hidden="true"
                    />

                    {isResending
                      ? "Sending new code..."
                      : canResend
                        ? "Resend verification code"
                        : `Resend available in ${formatTimer(
                            secondsRemaining,
                          )}`}
                  </button>
                </div>

                <button
                  type="button"
                  className="otp-change-email"
                  onClick={handleChangeEmail}
                >
                  Change email address
                </button>

                <div className="otp-security-note">
                  <ShieldCheck
                    size={17}
                    aria-hidden="true"
                  />

                  <span>
                    Never share your
                    verification code with
                    anyone, including SmartTap
                    or AiGONIC support teams.
                  </span>
                </div>
              </>
            ) : (
              <div
                className="otp-success"
                aria-live="polite"
              >
                <div className="otp-success__visual">
                  <div className="otp-success__rings">
                    <span />
                    <span />
                    <span />
                  </div>

                  <div className="otp-success__icon">
                    <CheckCircle2
                      size={40}
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <span className="otp-form-heading__badge">
                  Verification successful
                </span>

                <h2>
                  Your identity is securely
                  verified
                </h2>

                <p>
                  Your verification was
                  completed successfully.
                  Continue to the next secure
                  step.
                </p>

                <div className="otp-success__status">
                  <ShieldCheck
                    size={19}
                    aria-hidden="true"
                  />

                  <div>
                    <strong>
                      Secure access approved
                    </strong>

                    <span>
                      Your verified session is
                      ready to continue.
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
                  onClick={handleContinue}
                >
                  {purpose ===
                  "password-reset"
                    ? "Create a new password"
                    : "Continue to SmartTap dashboard"}
                </Button>
              </div>
            )}
          </div>
        </section>
      </section>
    </main>
  );
}