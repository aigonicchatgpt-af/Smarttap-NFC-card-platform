import {
  forwardRef,
  useId,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
} from "lucide-react";

import "./SmartInput.css";

export type SmartInputSize = "sm" | "md" | "lg";

export type SmartInputProps =
  InputHTMLAttributes<HTMLInputElement> & {
    label?: string;
    helperText?: string;
    error?: string;
    successText?: string;
    leftIcon?: ReactNode;
    rightIcon?: ReactNode;
    sizeVariant?: SmartInputSize;
    fullWidth?: boolean;
  };

export const SmartInput = forwardRef<
  HTMLInputElement,
  SmartInputProps
>(function SmartInput(
  {
    id,
    label,
    helperText,
    error,
    successText,
    leftIcon,
    rightIcon,
    sizeVariant = "md",
    fullWidth = true,
    type = "text",
    required,
    disabled,
    className = "",
    ...inputProps
  },
  ref,
) {
  const generatedId = useId();

  const inputId =
    id ?? `smart-input-${generatedId.replace(/:/g, "")}`;

  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;
  const successId = `${inputId}-success`;

  const [showPassword, setShowPassword] =
    useState(false);

  const isPassword = type === "password";

  const resolvedType =
    isPassword && showPassword
      ? "text"
      : type;

  const describedBy = error
    ? errorId
    : successText
      ? successId
      : helperText
        ? helperId
        : undefined;

  const wrapperClassName = [
    "smart-input",
    `smart-input--${sizeVariant}`,
    fullWidth ? "smart-input--full" : "",
    error ? "smart-input--error" : "",
    successText ? "smart-input--success" : "",
    disabled ? "smart-input--disabled" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={wrapperClassName}>
      {label && (
        <label
          htmlFor={inputId}
          className="smart-input__label"
        >
          <span>{label}</span>

          {required && (
            <strong aria-hidden="true">*</strong>
          )}
        </label>
      )}

      <div className="smart-input__shell">
        <span
          className="smart-input__glow"
          aria-hidden="true"
        />

        {leftIcon && (
          <span
            className="smart-input__icon smart-input__icon--left"
            aria-hidden="true"
          >
            {leftIcon}
          </span>
        )}

        <input
          {...inputProps}
          ref={ref}
          id={inputId}
          type={resolvedType}
          required={required}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className="smart-input__field"
        />

        {isPassword ? (
          <button
            type="button"
            className="smart-input__password-button"
            aria-label={
              showPassword
                ? "Hide password"
                : "Show password"
            }
            disabled={disabled}
            onClick={() => {
              setShowPassword(
                (currentValue) => !currentValue,
              );
            }}
          >
            {showPassword ? (
              <EyeOff
                size={19}
                aria-hidden="true"
              />
            ) : (
              <Eye
                size={19}
                aria-hidden="true"
              />
            )}
          </button>
        ) : (
          rightIcon && (
            <span
              className="smart-input__icon smart-input__icon--right"
              aria-hidden="true"
            >
              {rightIcon}
            </span>
          )
        )}

        {successText && !error && (
          <span
            className="smart-input__success-icon"
            aria-hidden="true"
          >
            <CheckCircle2 size={18} />
          </span>
        )}
      </div>

      {error ? (
        <p
          id={errorId}
          className="smart-input__message smart-input__message--error"
          role="alert"
        >
          <AlertCircle
            size={15}
            aria-hidden="true"
          />

          {error}
        </p>
      ) : successText ? (
        <p
          id={successId}
          className="smart-input__message smart-input__message--success"
        >
          <CheckCircle2
            size={15}
            aria-hidden="true"
          />

          {successText}
        </p>
      ) : helperText ? (
        <p
          id={helperId}
          className="smart-input__message"
        >
          {helperText}
        </p>
      ) : null}
    </div>
  );
});