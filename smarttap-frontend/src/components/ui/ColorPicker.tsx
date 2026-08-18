import { Check } from "lucide-react";

type ColorPickerProps = {
  label: string;
  value: string;
  presets?: string[];
  onChange: (value: string) => void;
};

const DEFAULT_PRESETS = [
  "#17122F",
  "#6C3BFF",
  "#2563EB",
  "#EC4899",
  "#22C55E",
  "#F97316",
];

export function ColorPicker({
  label,
  value,
  presets = DEFAULT_PRESETS,
  onChange,
}: ColorPickerProps) {
  return (
    <div className="qr-color-picker">
      <div className="qr-color-picker__header">
        <span>
          {label}
        </span>

        <strong>
          {value.toUpperCase()}
        </strong>
      </div>

      <div className="qr-color-picker__row">
        <label className="qr-color-picker__native">
          <input
            type="color"
            value={value}
            onChange={(event) =>
              onChange(
                event.target.value,
              )
            }
          />

          <span
            style={{
              background: value,
            }}
          />
        </label>

        {presets.map(
          (preset) => {
            const isActive =
              preset.toLowerCase() ===
              value.toLowerCase();

            return (
              <button
                key={preset}
                type="button"
                className={
                  isActive
                    ? "qr-color-picker__preset qr-color-picker__preset--active"
                    : "qr-color-picker__preset"
                }
                style={{
                  background: preset,
                }}
                aria-label={`Use ${preset}`}
                onClick={() =>
                  onChange(preset)
                }
              >
                {isActive && (
                  <Check
                    size={14}
                  />
                )}
              </button>
            );
          },
        )}
      </div>
    </div>
  );
}
