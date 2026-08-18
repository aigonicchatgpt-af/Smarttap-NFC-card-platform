import {
  Activity,
  Edit3,
  FileImage,
  Share2,
  X,
  Download,
} from "lucide-react";

import type {
  QrItem,
} from "../../pages/qr/qrTypes";
import {
  formatQrDate,
} from "../../pages/qr/qrUtils";
import { QrPreview } from "./QrPreview";

type QrDrawerProps = {
  item: QrItem | null;
  onClose: () => void;
  onEdit: (item: QrItem) => void;
  onDownloadPng: (item: QrItem) => void;
  onDownloadSvg: (item: QrItem) => void;
  onShare: (item: QrItem) => void;
};

export function QrDrawer({
  item,
  onClose,
  onEdit,
  onDownloadPng,
  onDownloadSvg,
  onShare,
}: QrDrawerProps) {
  if (!item) {
    return null;
  }

  return (
    <div
      className="qr-page__drawer-backdrop"
      onMouseDown={(event) => {
        if (
          event.target ===
          event.currentTarget
        ) {
          onClose();
        }
      }}
    >
      <aside className="qr-page__drawer">
        <header>
          <span>
            <Activity size={23} />
          </span>

          <div>
            <small>
              Dynamic QR profile
            </small>

            <h2>
              {item.name}
            </h2>

            <p>
              {item.url}
            </p>
          </div>

          <button
            type="button"
            aria-label="Close QR details"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </header>

        <section
          className={`qr-page__drawer-preview qr-page__drawer-preview--${item.color}`}
        >
          <QrPreview
            value={item.url}
            foreground={
              item.foreground
            }
            background={
              item.background
            }
            size={300}
          />
        </section>

        <section className="qr-page__drawer-actions">
          <button
            type="button"
            onClick={() =>
              onEdit(item)
            }
          >
            <Edit3 size={17} />
            Edit
          </button>

          <button
            type="button"
            onClick={() =>
              onDownloadPng(item)
            }
          >
            <FileImage size={17} />
            PNG
          </button>

          <button
            type="button"
            onClick={() =>
              onDownloadSvg(item)
            }
          >
            <Download size={17} />
            SVG
          </button>

          <button
            type="button"
            onClick={() =>
              onShare(item)
            }
          >
            <Share2 size={17} />
            Share
          </button>
        </section>

        <section className="qr-page__drawer-info">
          {[
            [
              "Owner",
              item.owner,
            ],
            [
              "Category",
              item.category,
            ],
            [
              "Status",
              item.status,
            ],
            [
              "Created",
              formatQrDate(
                item.createdAt,
              ),
            ],
            [
              "Total scans",
              item.scans.toLocaleString(
                "en-IN",
              ),
            ],
            [
              "Last scan",
              item.lastScan,
            ],
          ].map(
            ([label, value]) => (
              <article
                key={label}
              >
                <small>
                  {label}
                </small>

                <strong>
                  {value}
                </strong>
              </article>
            ),
          )}
        </section>
      </aside>
    </div>
  );
}