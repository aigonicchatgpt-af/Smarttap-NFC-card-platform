import {
  forwardRef,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";

import "./SmartButton.css";

export type SmartButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "arrow"
  | "danger";

export type SmartButtonSize =
  | "sm"
  | "md"
  | "lg";

export type SmartButtonProps =
  ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: SmartButtonVariant;
    size?: SmartButtonSize;
    leftIcon?: ReactNode;
    rightIcon?: ReactNode;
    loading?: boolean;
    fullWidth?: boolean;
  };

export const SmartButton = forwardRef<
  HTMLButtonElement,
  SmartButtonProps
>(function SmartButton(
  {
    children,
    variant = "primary",
    size = "md",
    leftIcon,
    rightIcon,
    loading = false,
    fullWidth = false,
    disabled,
    className = "",
    type = "button",
    ...buttonProps
  },
  ref,
) {
  const classes = [
    "smart-button",
    `smart-button--${variant}`,
    `smart-button--${size}`,
    fullWidth ? "smart-button--full" : "",
    loading ? "smart-button--loading" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      {...buttonProps}
      ref={ref}
      type={type}
      className={classes}
      disabled={disabled || loading}
    >
      <span className="smart-button__shine" />

      <span className="smart-button__content">
        {loading ? (
          <span
            className="smart-button__loader"
            aria-hidden="true"
          />
        ) : (
          leftIcon && (
            <span className="smart-button__icon smart-button__icon--left">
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

      {variant === "arrow" && (
        <span
          className="smart-button__arrow-tail"
          aria-hidden="true"
        />
      )}
    </button>
  );
});