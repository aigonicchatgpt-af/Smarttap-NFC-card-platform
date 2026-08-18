import {
  Check,
  ChevronDown,
  type LucideIcon,
} from "lucide-react";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

export type NfcSelectOption<T extends string> = {
  value: T;
  label: string;
  description?: string;
  icon?: LucideIcon;
};

type NfcSmartSelectProps<T extends string> = {
  label: string;
  value: T;
  options: NfcSelectOption<T>[];
  icon: LucideIcon;
  onChange: (value: T) => void;
};

type MenuPosition = {
  top: number;
  left: number;
  width: number;
};

export function NfcSmartSelect<T extends string>({
  label,
  value,
  options,
  icon: MainIcon,
  onChange,
}: NfcSmartSelectProps<T>) {
  const [isOpen, setIsOpen] = useState(false);

  const [menuPosition, setMenuPosition] =
    useState<MenuPosition>({
      top: 0,
      left: 0,
      width: 0,
    });

  const triggerRef =
    useRef<HTMLButtonElement | null>(null);

  const menuRef =
    useRef<HTMLDivElement | null>(null);

  const selectedOption =
    options.find(
      (option) => option.value === value,
    ) ?? options[0];

  const updateMenuPosition = () => {
    const trigger = triggerRef.current;

    if (!trigger) {
      return;
    }

    const rect =
      trigger.getBoundingClientRect();

    const viewportPadding = 12;

    const desiredWidth =
      Math.max(rect.width, 280);

    const left = Math.max(
      viewportPadding,
      Math.min(
        rect.left,
        window.innerWidth -
          desiredWidth -
          viewportPadding,
      ),
    );

    setMenuPosition({
      top: rect.bottom + 10,
      left,
      width: Math.min(
        desiredWidth,
        window.innerWidth -
          viewportPadding * 2,
      ),
    });
  };

  useLayoutEffect(() => {
    if (isOpen) {
      updateMenuPosition();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const reposition = () =>
      updateMenuPosition();

    window.addEventListener(
      "resize",
      reposition,
    );

    window.addEventListener(
      "scroll",
      reposition,
      true,
    );

    return () => {
      window.removeEventListener(
        "resize",
        reposition,
      );

      window.removeEventListener(
        "scroll",
        reposition,
        true,
      );
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const closeOnOutsideClick = (
      event: MouseEvent,
    ) => {
      const target =
        event.target as Node;

      const insideTrigger =
        triggerRef.current?.contains(target);

      const insideMenu =
        menuRef.current?.contains(target);

      if (!insideTrigger && !insideMenu) {
        setIsOpen(false);
      }
    };

    const closeOnEscape = (
      event: KeyboardEvent,
    ) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener(
      "mousedown",
      closeOnOutsideClick,
    );

    document.addEventListener(
      "keydown",
      closeOnEscape,
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        closeOnOutsideClick,
      );

      document.removeEventListener(
        "keydown",
        closeOnEscape,
      );
    };
  }, [isOpen]);

  return (
    <div
      className={
        isOpen
          ? "nfc-smart-select nfc-smart-select--open"
          : "nfc-smart-select"
      }
    >
      <button
        ref={triggerRef}
        type="button"
        className="nfc-smart-select__trigger"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onClick={() =>
          setIsOpen(
            (current) => !current,
          )
        }
      >
        <span className="nfc-smart-select__main-icon">
          <MainIcon size={18} />
        </span>

        <span className="nfc-smart-select__content">
          <small>{label}</small>
          <strong>
            {selectedOption.label}
          </strong>
        </span>

        <span className="nfc-smart-select__arrow">
          <ChevronDown size={17} />
        </span>
      </button>

      {isOpen &&
        createPortal(
          <div
            ref={menuRef}
            className="nfc-smart-select__menu nfc-smart-select__menu--portal"
            role="listbox"
            style={{
              position: "fixed",
              top: menuPosition.top,
              left: menuPosition.left,
              width: menuPosition.width,
            }}
          >
            <div className="nfc-smart-select__menu-title">
              <span>
                <MainIcon size={15} />
              </span>

              <div>
                <small>
                  Choose option
                </small>
                <strong>{label}</strong>
              </div>
            </div>

            <div className="nfc-smart-select__options">
              {options.map((option) => {
                const OptionIcon =
                  option.icon;

                const isSelected =
                  option.value === value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={
                      isSelected
                        ? "nfc-smart-select__option nfc-smart-select__option--selected"
                        : "nfc-smart-select__option"
                    }
                    onClick={() => {
                      onChange(option.value);
                      setIsOpen(false);
                      triggerRef.current?.focus();
                    }}
                  >
                    <span className="nfc-smart-select__option-icon">
                      {OptionIcon ? (
                        <OptionIcon size={16} />
                      ) : (
                        <MainIcon size={16} />
                      )}
                    </span>

                    <span className="nfc-smart-select__option-copy">
                      <strong>
                        {option.label}
                      </strong>

                      {option.description && (
                        <small>
                          {option.description}
                        </small>
                      )}
                    </span>

                    <span className="nfc-smart-select__check">
                      {isSelected && (
                        <Check size={14} />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}