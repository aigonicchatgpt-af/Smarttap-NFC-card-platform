import {
  Check,
  ChevronDown,
  type LucideIcon,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
} from "react";

export type QrSelectOption<T extends string> = {
  value: T;
  label: string;
  description?: string;
  icon?: LucideIcon;
};

type QrSmartSelectProps<T extends string> = {
  label: string;
  value: T;
  options: QrSelectOption<T>[];
  icon: LucideIcon;
  onChange: (value: T) => void;
};

export function QrSmartSelect<T extends string>({
  label,
  value,
  options,
  icon: MainIcon,
  onChange,
}: QrSmartSelectProps<T>) {
  const [isOpen, setIsOpen] =
    useState(false);

  const rootRef =
    useRef<HTMLDivElement | null>(null);

  const selectedOption =
    options.find(
      (option) =>
        option.value === value,
    ) ?? options[0];

  useEffect(() => {
    const closeDropdown = (
      event: MouseEvent,
    ) => {
      if (
        rootRef.current &&
        !rootRef.current.contains(
          event.target as Node,
        )
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      closeDropdown,
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        closeDropdown,
      );
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className={
        isOpen
          ? "qr-smart-select qr-smart-select--open"
          : "qr-smart-select"
      }
    >
      <button
        type="button"
        className="qr-smart-select__trigger"
        aria-expanded={isOpen}
        onClick={() =>
          setIsOpen(
            (current) =>
              !current,
          )
        }
      >
        <span className="qr-smart-select__icon">
          <MainIcon size={18} />
        </span>

        <span className="qr-smart-select__copy">
          <small>
            {label}
          </small>

          <strong>
            {selectedOption.label}
          </strong>
        </span>

        <span className="qr-smart-select__arrow">
          <ChevronDown size={17} />
        </span>
      </button>

      {isOpen && (
        <div className="qr-smart-select__menu">
          <div className="qr-smart-select__menu-title">
            <MainIcon size={16} />

            <span>
              <small>
                Choose option
              </small>

              <strong>
                {label}
              </strong>
            </span>
          </div>

          <div className="qr-smart-select__options">
            {options.map(
              (option) => {
                const OptionIcon =
                  option.icon;

                const active =
                  option.value === value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    className={
                      active
                        ? "qr-smart-select__option qr-smart-select__option--active"
                        : "qr-smart-select__option"
                    }
                    onClick={() => {
                      onChange(
                        option.value,
                      );

                      setIsOpen(false);
                    }}
                  >
                    <span className="qr-smart-select__option-icon">
                      {OptionIcon ? (
                        <OptionIcon
                          size={16}
                        />
                      ) : (
                        <MainIcon
                          size={16}
                        />
                      )}
                    </span>

                    <span className="qr-smart-select__option-copy">
                      <strong>
                        {option.label}
                      </strong>

                      {option.description && (
                        <small>
                          {
                            option.description
                          }
                        </small>
                      )}
                    </span>

                    <i>
                      {active && (
                        <Check
                          size={14}
                        />
                      )}
                    </i>
                  </button>
                );
              },
            )}
          </div>
        </div>
      )}
    </div>
  );
}