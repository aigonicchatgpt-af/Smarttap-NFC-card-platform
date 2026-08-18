import {
  forwardRef,
  useId,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import {
  AlertCircle,
  Eye,
  EyeOff,
} from "lucide-react";

import "./Input.css";

export type InputProps =
  InputHTMLAttributes<HTMLInputElement> & {
    label?: string;
    error?: string;
    helperText?: string;
    leftIcon?: ReactNode;
    rightIcon?: ReactNode;
    fullWidth?: boolean;
  };

export const Input = forwardRef<
  HTMLInputElement,
  InputProps
>(function Input(
  {
    id,
    label,
    error,
    helperText,
    leftIcon,
    rightIcon,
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
    id ?? `smarttap-input-${generatedId}`;

  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  const [isPasswordVisible, setIsPasswordVisible] =
    useState(false);

  const isPassword = type === "password";

  const resolvedType =
    isPassword && isPasswordVisible
      ? "text"
      : type;

  const describedBy = error
    ? errorId
    : helperText
      ? helperId
      : undefined;

  return (
    <div
      className={[
        "ui-input",
        fullWidth ? "ui-input--full" : "",
        error ? "ui-input--error" : "",
        disabled ? "ui-input--disabled" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {label && (
        <label
          className="ui-input__label"
          htmlFor={inputId}
        >
          <span>{label}</span>

          {required && (
            <strong aria-hidden="true">*</strong>
          )}
        </label>
      )}

      <div className="ui-input__control">
        {leftIcon && (
          <span
            className="ui-input__left-icon"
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
          className="ui-input__field"
        />

        {isPassword ? (
          <button
            type="button"
            className="ui-input__password-toggle"
            aria-label={
              isPasswordVisible
                ? "Hide password"
                : "Show password"
            }
            disabled={disabled}
            onClick={() => {
              setIsPasswordVisible(
                (currentValue) => !currentValue,
              );
            }}
          >
            {isPasswordVisible ? (
              <EyeOff
                size={18}
                aria-hidden="true"
              />
            ) : (
              <Eye
                size={18}
                aria-hidden="true"
              />
            )}
          </button>
        ) : (
          rightIcon && (
            <span
              className="ui-input__right-icon"
              aria-hidden="true"
            >
              {rightIcon}
            </span>
          )
        )}
      </div>

      {error ? (
        <p
          id={errorId}
          className="ui-input__message ui-input__message--error"
          role="alert"
        >
          <AlertCircle
            size={15}
            aria-hidden="true"
          />

          {error}
        </p>
      ) : (
        helperText && (
          <p
            id={helperId}
            className="ui-input__message"
          >
            {helperText}
          </p>
        )
      )}
    </div>
  );
});