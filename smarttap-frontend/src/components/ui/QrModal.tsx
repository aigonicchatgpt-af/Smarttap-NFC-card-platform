import {
  ArrowRight,
  X,
} from "lucide-react";
import {
  type FormEvent,
} from "react";

import type {
  QrCategory,
  QrFormState,
} from "../../pages/qr/qrTypes";
import { ColorPicker } from "./ColorPicker";
import { QrPreview } from "./QrPreview";

type QrModalProps = {
  open: boolean;
  editing: boolean;
  form: QrFormState;
  onChange: (
    form: QrFormState,
  ) => void;
  onClose: () => void;
  onSubmit: (
    event: FormEvent<HTMLFormElement>,
  ) => void;
};

export function QrModal({
  open,
  editing,
  form,
  onChange,
  onClose,
  onSubmit,
}: QrModalProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="qr-page__modal-backdrop">
      <section className="qr-page__modal">
        <header>
          <span>
            QR
          </span>

          <div>
            <small>
              SmartTap QR studio
            </small>

            <h2>
              {editing
                ? "Edit QR code"
                : "Create QR code"}
            </h2>

            <p>
              Design a real scannable QR with
              live preview.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </header>

        <form
          onSubmit={onSubmit}
        >
          <div className="qr-page__builder-grid">
            <div className="qr-page__builder-fields">
              <label>
                QR name

                <input
                  value={
                    form.name
                  }
                  placeholder="Example: Workshop Registration"
                  onChange={(event) =>
                    onChange({
                      ...form,
                      name:
                        event.target.value,
                    })
                  }
                />
              </label>

              <label>
                Destination URL

                <input
                  value={
                    form.url
                  }
                  placeholder="https://example.com"
                  onChange={(event) =>
                    onChange({
                      ...form,
                      url:
                        event.target.value,
                    })
                  }
                />
              </label>

              <label>
                Owner

                <input
                  value={
                    form.owner
                  }
                  placeholder="Example: Arun N."
                  onChange={(event) =>
                    onChange({
                      ...form,
                      owner:
                        event.target.value,
                    })
                  }
                />
              </label>

              <label>
                Category

                <select
                  value={
                    form.category
                  }
                  onChange={(event) =>
                    onChange({
                      ...form,
                      category:
                        event.target
                          .value as QrCategory,
                    })
                  }
                >
                  <option value="business">
                    Business
                  </option>

                  <option value="event">
                    Event
                  </option>

                  <option value="product">
                    Product
                  </option>

                  <option value="payment">
                    Payment
                  </option>

                  <option value="other">
                    Other
                  </option>
                </select>
              </label>

              <ColorPicker
                label="Foreground"
                value={
                  form.foreground
                }
                onChange={(value) =>
                  onChange({
                    ...form,
                    foreground:
                      value,
                  })
                }
              />

              <ColorPicker
                label="Background"
                value={
                  form.background
                }
                presets={[
                  "#FFFFFF",
                  "#F7F3FF",
                  "#F1F5F9",
                  "#FFF7ED",
                  "#ECFDF5",
                ]}
                onChange={(value) =>
                  onChange({
                    ...form,
                    background:
                      value,
                  })
                }
              />
            </div>

            <aside className="qr-page__builder-preview">
              <small>
                Live preview
              </small>

              <QrPreview
                value={
                  form.url ||
                  "https://www.aigonicai.com"
                }
                foreground={
                  form.foreground
                }
                background={
                  form.background
                }
                size={300}
              />

              <strong>
                {form.name ||
                  "Your QR code"}
              </strong>

              <p>
                {form.url ||
                  "Enter a destination URL"}
              </p>
            </aside>
          </div>

          <footer>
            <button
              type="button"
              className="qr-page__modal-secondary"
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="qr-page__primary-button"
            >
              {editing
                ? "Save changes"
                : "Create QR code"}

              <ArrowRight
                size={17}
              />
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}