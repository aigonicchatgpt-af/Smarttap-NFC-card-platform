import {
  Check,
  ChevronDown,
  Search,
  X,
} from "lucide-react";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

import "./SmartSelect.css";

export type SmartSelectOption = {
  value: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  disabled?: boolean;
};

export type SmartSelectProps = {
  label?: string;
  placeholder?: string;
  value: string;
  options: SmartSelectOption[];
  onChange: (value: string) => void;
  error?: string;
  helperText?: string;
  leftIcon?: ReactNode;
  searchable?: boolean;
  clearable?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
  ariaLabel?: string;
};

export function SmartSelect({
  label,
  placeholder = "Select an option",
  value,
  options,
  onChange,
  error,
  helperText,
  leftIcon,
  searchable = false,
  clearable = false,
  disabled = false,
  fullWidth = true,
  className = "",
  ariaLabel,
}: SmartSelectProps) {
  const generatedId = useId();
  const selectId = `smart-select-${generatedId.replace(
    /:/g,
    "",
  )}`;

  const wrapperRef =
    useRef<HTMLDivElement | null>(null);

  const triggerRef =
    useRef<HTMLButtonElement | null>(null);

  const searchInputRef =
    useRef<HTMLInputElement | null>(null);

  const menuRef =
    useRef<HTMLDivElement | null>(null);

  const [isOpen, setIsOpen] = useState(false);

  const [menuStyle, setMenuStyle] =
    useState<CSSProperties>({});
  const [searchQuery, setSearchQuery] =
    useState("");
  const [highlightedIndex, setHighlightedIndex] =
    useState(0);

  const selectedOption = useMemo(
    () =>
      options.find(
        (option) => option.value === value,
      ),
    [options, value],
  );

  const filteredOptions = useMemo(() => {
    const normalizedSearch =
      searchQuery.trim().toLowerCase();

    if (!normalizedSearch) {
      return options;
    }

    return options.filter((option) => {
      const searchableText = [
        option.label,
        option.description ?? "",
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(
        normalizedSearch,
      );
    });
  }, [options, searchQuery]);

  const enabledOptions = useMemo(
    () =>
      filteredOptions.filter(
        (option) => !option.disabled,
      ),
    [filteredOptions],
  );

  useEffect(() => {
    const handleOutsideClick = (
      event: MouseEvent,
    ) => {
      const target =
        event.target as Node;

      const clickedInsideTrigger =
        wrapperRef.current?.contains(
          target,
        );

      const clickedInsideMenu =
        menuRef.current?.contains(
          target,
        );

      if (
        !clickedInsideTrigger &&
        !clickedInsideMenu
      ) {
        setIsOpen(false);
        setSearchQuery("");
      }
    };

    document.addEventListener(
      "mousedown",
      handleOutsideClick,
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick,
      );
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const updateMenuPosition = () => {
      const trigger =
        triggerRef.current;

      if (!trigger) {
        return;
      }

      const rect =
        trigger.getBoundingClientRect();

      const viewportPadding = 12;
      const menuGap = 10;
      const availableBelow =
        window.innerHeight -
        rect.bottom -
        viewportPadding;
      const availableAbove =
        rect.top -
        viewportPadding;

      const shouldOpenAbove =
        availableBelow < 260 &&
        availableAbove >
          availableBelow;

      const maxHeight = Math.max(
        180,
        Math.min(
          360,
          shouldOpenAbove
            ? availableAbove -
                menuGap
            : availableBelow -
                menuGap,
        ),
      );

      setMenuStyle({
        position: "fixed",
        left: `${Math.max(
          viewportPadding,
          rect.left,
        )}px`,
        width: `${Math.min(
          rect.width,
          window.innerWidth -
            viewportPadding * 2,
        )}px`,
        maxHeight: `${maxHeight}px`,
        ...(shouldOpenAbove
          ? {
              bottom: `${
                window.innerHeight -
                rect.top +
                menuGap
              }px`,
              top: "auto",
            }
          : {
              top: `${
                rect.bottom +
                menuGap
              }px`,
              bottom: "auto",
            }),
      });
    };

    updateMenuPosition();

    const animationFrame =
      window.requestAnimationFrame(
        () => {
          setHighlightedIndex(0);

          if (searchable) {
            searchInputRef.current?.focus();
          } else {
            menuRef.current?.focus();
          }
        },
      );

    window.addEventListener(
      "resize",
      updateMenuPosition,
    );

    window.addEventListener(
      "scroll",
      updateMenuPosition,
      true,
    );

    return () => {
      window.cancelAnimationFrame(
        animationFrame,
      );

      window.removeEventListener(
        "resize",
        updateMenuPosition,
      );

      window.removeEventListener(
        "scroll",
        updateMenuPosition,
        true,
      );
    };
  }, [isOpen, searchable]);

  useEffect(() => {
    if (
      highlightedIndex >=
      enabledOptions.length
    ) {
      setHighlightedIndex(
        Math.max(enabledOptions.length - 1, 0),
      );
    }
  }, [
    enabledOptions.length,
    highlightedIndex,
  ]);

  const handleSelect = (
    option: SmartSelectOption,
  ) => {
    if (option.disabled) {
      return;
    }

    onChange(option.value);
    setIsOpen(false);
    setSearchQuery("");

    window.setTimeout(() => {
      triggerRef.current?.focus();
    }, 0);
  };

  const handleClear = () => {
    onChange("");
    setSearchQuery("");
    setIsOpen(false);

    window.setTimeout(() => {
      triggerRef.current?.focus();
    }, 0);
  };

  const handleTriggerKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
  ) => {
    if (disabled) {
      return;
    }

    if (
      event.key === "Enter" ||
      event.key === " " ||
      event.key === "ArrowDown"
    ) {
      event.preventDefault();
      setIsOpen(true);
    }

    if (event.key === "Escape") {
      setIsOpen(false);
    }
  };

  const handleMenuKeyDown = (
    event: KeyboardEvent<HTMLDivElement>,
  ) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();

      setHighlightedIndex(
        (currentIndex) =>
          enabledOptions.length === 0
            ? 0
            : (currentIndex + 1) %
              enabledOptions.length,
      );
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      setHighlightedIndex(
        (currentIndex) =>
          enabledOptions.length === 0
            ? 0
            : (currentIndex -
                1 +
                enabledOptions.length) %
              enabledOptions.length,
      );
    }

    if (event.key === "Enter") {
      event.preventDefault();

      const option =
        enabledOptions[highlightedIndex];

      if (option) {
        handleSelect(option);
      }
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setIsOpen(false);
      setSearchQuery("");

      window.setTimeout(() => {
        triggerRef.current?.focus();
      }, 0);
    }
  };

  const wrapperClassName = [
    "smart-select",
    fullWidth ? "smart-select--full" : "",
    isOpen ? "smart-select--open" : "",
    error ? "smart-select--error" : "",
    disabled ? "smart-select--disabled" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={wrapperRef}
      className={wrapperClassName}
    >
      {label && (
        <label
          htmlFor={selectId}
          className="smart-select__label"
        >
          {label}
        </label>
      )}

      <div className="smart-select__control">
        <button
          ref={triggerRef}
          id={selectId}
          type="button"
          className="smart-select__trigger"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-label={
            ariaLabel ??
            label ??
            placeholder
          }
          disabled={disabled}
          onClick={() => {
            setIsOpen(
              (currentValue) => !currentValue,
            );
          }}
          onKeyDown={handleTriggerKeyDown}
        >
          <span className="smart-select__trigger-glow" />

          {leftIcon && (
            <span
              className="smart-select__left-icon"
              aria-hidden="true"
            >
              {leftIcon}
            </span>
          )}

          <span className="smart-select__selected">
            {selectedOption?.icon && (
              <span className="smart-select__selected-icon">
                {selectedOption.icon}
              </span>
            )}

            <span>
              <strong>
                {selectedOption?.label ??
                  placeholder}
              </strong>

              {selectedOption?.description && (
                <small>
                  {
                    selectedOption.description
                  }
                </small>
              )}
            </span>
          </span>

          <span className="smart-select__trigger-actions">
            {clearable &&
              value &&
              !disabled && (
                <span
                  className="smart-select__clear"
                  role="button"
                  tabIndex={0}
                  aria-label="Clear selected option"
                  onClick={(event) => {
                    event.stopPropagation();
                    handleClear();
                  }}
                  onKeyDown={(event) => {
                    if (
                      event.key === "Enter" ||
                      event.key === " "
                    ) {
                      event.preventDefault();
                      event.stopPropagation();
                      handleClear();
                    }
                  }}
                >
                  <X size={16} />
                </span>
              )}

            <ChevronDown
              size={19}
              className="smart-select__chevron"
              aria-hidden="true"
            />
          </span>
        </button>

        {isOpen &&
          !disabled &&
          createPortal(
            <div
              ref={menuRef}
              className="smart-select__menu smart-select__menu--portal"
              role="listbox"
              aria-label={
                ariaLabel ??
                label ??
                placeholder
              }
              tabIndex={-1}
              style={menuStyle}
              onKeyDown={
                handleMenuKeyDown
              }
            >
            <span className="smart-select__menu-glow" />

            {searchable && (
              <div className="smart-select__search">
                <Search
                  size={17}
                  aria-hidden="true"
                />

                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  placeholder="Search options..."
                  aria-label="Search options"
                  onChange={(event) => {
                    setSearchQuery(
                      event.target.value,
                    );
                    setHighlightedIndex(0);
                  }}
                />

                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear option search"
                    onClick={() => {
                      setSearchQuery("");
                    }}
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
            )}

            <div className="smart-select__options">
              {filteredOptions.length === 0 ? (
                <div className="smart-select__empty">
                  <Search
                    size={20}
                    aria-hidden="true"
                  />

                  <strong>
                    No matching options
                  </strong>

                  <span>
                    Try another search term.
                  </span>
                </div>
              ) : (
                filteredOptions.map(
                  (option) => {
                    const enabledIndex =
                      enabledOptions.findIndex(
                        (enabledOption) =>
                          enabledOption.value ===
                          option.value,
                      );

                    const isHighlighted =
                      !option.disabled &&
                      enabledIndex ===
                        highlightedIndex;

                    const isSelected =
                      option.value === value;

                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="option"
                        aria-selected={
                          isSelected
                        }
                        disabled={
                          option.disabled
                        }
                        className={[
                          "smart-select__option",
                          isHighlighted
                            ? "smart-select__option--highlighted"
                            : "",
                          isSelected
                            ? "smart-select__option--selected"
                            : "",
                          option.disabled
                            ? "smart-select__option--disabled"
                            : "",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                        onMouseEnter={() => {
                          if (
                            !option.disabled &&
                            enabledIndex >= 0
                          ) {
                            setHighlightedIndex(
                              enabledIndex,
                            );
                          }
                        }}
                        onClick={() => {
                          handleSelect(option);
                        }}
                      >
                        {option.icon && (
                          <span className="smart-select__option-icon">
                            {option.icon}
                          </span>
                        )}

                        <span className="smart-select__option-content">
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

                        {isSelected && (
                          <span className="smart-select__option-check">
                            <Check size={16} />
                          </span>
                        )}
                      </button>
                    );
                  },
                )
              )}
            </div>
            </div>,
            document.body,
          )}
      </div>

      {error ? (
        <p className="smart-select__message smart-select__message--error">
          {error}
        </p>
      ) : helperText ? (
        <p className="smart-select__message">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}