import {
  forwardRef,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";

import "./Button.css";
import { LoaderCircle } from "lucide-react";
type ButtonVariant =
  | "primary"
  | "secondary"
  | "dark"
  | "ghost"
  | "danger";

type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export const Button = forwardRef<
  HTMLButtonElement,
  ButtonProps
>(
  (
    {
      children,
      variant = "primary",
      size = "md",
      fullWidth = false,
      loading = false,
      leftIcon,
      rightIcon,
      disabled,
      className = "",
      type = "button",
      ...props
    },
    ref,
  ) => {
    const buttonClasses = [
      "smart-button",
      `smart-button--${variant}`,
      `smart-button--${size}`,
      fullWidth ? "smart-button--full-width" : "",
      loading ? "smart-button--loading" : "",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <button
        ref={ref}
        type={type}
        className={buttonClasses}
        disabled={disabled || loading}
        aria-busy={loading}
        {...props}
      >
        <span className="smart-button__glow" />

        <span className="smart-button__content">
          {loading ? (
            <LoaderCircle
              size={18}
              className="smart-button__loader"
              aria-hidden="true"
            />
          ) : (
            leftIcon && (
              <span className="smart-button__icon">
                {leftIcon}
              </span>
            )
          )}

          <span className="smart-button__label">
            {loading ? "Please wait..." : children}
          </span>

          {!loading && rightIcon && (
            <span className="smart-button__icon smart-button__icon--right">
              {rightIcon}
            </span>
          )}
        </span>
      </button>
    );
  },
);

Button.displayName = "Button";