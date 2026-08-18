import {
  useId,
  type ChangeEvent,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { Check } from "lucide-react";

import "./Checkbox.css";

interface CheckboxProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "type" | "onChange"
  > {
  label?: ReactNode;
  description?: string;
  error?: string;
  onChange?: (checked: boolean) => void;
}

export function Checkbox({
  label,
  description,
  error,
  id,
  checked,
  defaultChecked,
  disabled,
  onChange,
  className = "",
  ...props
}: CheckboxProps) {
  const generatedId = useId();
  const checkboxId = id ?? `smart-checkbox-${generatedId}`;

  const handleChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    onChange?.(event.target.checked);
  };

  const wrapperClasses = [
    "smart-checkbox-group",
    error ? "smart-checkbox-group--error" : "",
    disabled ? "smart-checkbox-group--disabled" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={wrapperClasses}>
      <label
        htmlFor={checkboxId}
        className="smart-checkbox-label"
      >
        <span className="smart-checkbox-control">
          <input
            {...props}
            id={checkboxId}
            type="checkbox"
            checked={checked}
            defaultChecked={defaultChecked}
            disabled={disabled}
            onChange={handleChange}
            className="smart-checkbox-input"
            aria-invalid={Boolean(error)}
            aria-describedby={
              error
                ? `${checkboxId}-error`
                : description
                  ? `${checkboxId}-description`
                  : undefined
            }
          />

          <span
            className="smart-checkbox-box"
            aria-hidden="true"
          >
            <Check
              size={14}
              strokeWidth={3}
              className="smart-checkbox-check"
            />
          </span>
        </span>

        {(label || description) && (
          <span className="smart-checkbox-content">
            {label && (
              <span className="smart-checkbox-title">
                {label}
              </span>
            )}

            {description && (
              <span
                id={`${checkboxId}-description`}
                className="smart-checkbox-description"
              >
                {description}
              </span>
            )}
          </span>
        )}
      </label>

      {error && (
        <p
          id={`${checkboxId}-error`}
          className="smart-checkbox-error"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}