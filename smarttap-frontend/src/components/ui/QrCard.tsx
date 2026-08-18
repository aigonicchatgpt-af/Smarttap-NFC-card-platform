import {
  Ban,
  ChevronRight,
  Copy,
  Download,
  Edit3,
  Eye,
  FileImage,
  Link2,
  MoreHorizontal,
  Trash2,
  Zap,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
} from "react";

import type {
  QrItem,
} from "../../pages/qr/qrTypes";
import { QrPreview } from "./QrPreview";

type QrCardProps = {
  item: QrItem;
  onOpen: (item: QrItem) => void;
  onEdit: (item: QrItem) => void;
  onDuplicate: (item: QrItem) => void;
  onDownloadPng: (item: QrItem) => void;
  onDownloadSvg: (item: QrItem) => void;
  onCopyLink: (item: QrItem) => void;
  onToggleStatus: (item: QrItem) => void;
  onDelete: (item: QrItem) => void;
};

export function QrCard({
  item,
  onOpen,
  onEdit,
  onDuplicate,
  onDownloadPng,
  onDownloadSvg,
  onCopyLink,
  onToggleStatus,
  onDelete,
}: QrCardProps) {
  const [isOpen, setIsOpen] =
    useState(false);

  const menuRef =
    useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const close = (
      event: MouseEvent,
    ) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(
          event.target as Node,
        )
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      close,
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        close,
      );
    };
  }, []);

  const runAction = (
    action: () => void,
  ) => {
    action();
    setIsOpen(false);
  };

  return (
    <article
      className={`qr-card qr-card--${item.color}`}
    >
      <header>
        <span
          className={`qr-card__status qr-card__status--${item.status}`}
        >
          {item.status}
        </span>

        <div
          ref={menuRef}
          className="qr-card__menu-wrap"
        >
          <button
            type="button"
            className="qr-card__menu-button"
            aria-label={`Open ${item.name} actions`}
            onClick={() =>
              setIsOpen(
                (current) =>
                  !current,
              )
            }
          >
            <MoreHorizontal
              size={18}
            />
          </button>

          {isOpen && (
            <div className="qr-card__menu">
              <button
                type="button"
                onClick={() =>
                  runAction(
                    () =>
                      onOpen(item),
                  )
                }
              >
                <Eye size={15} />
                Preview
              </button>

              <button
                type="button"
                onClick={() =>
                  runAction(
                    () =>
                      onEdit(item),
                  )
                }
              >
                <Edit3 size={15} />
                Edit
              </button>

              <button
                type="button"
                onClick={() =>
                  runAction(
                    () =>
                      onDuplicate(item),
                  )
                }
              >
                <Copy size={15} />
                Duplicate
              </button>

              <button
                type="button"
                onClick={() =>
                  runAction(
                    () =>
                      onDownloadPng(item),
                  )
                }
              >
                <FileImage size={15} />
                Download PNG
              </button>

              <button
                type="button"
                onClick={() =>
                  runAction(
                    () =>
                      onDownloadSvg(item),
                  )
                }
              >
                <Download size={15} />
                Download SVG
              </button>

              <button
                type="button"
                onClick={() =>
                  runAction(
                    () =>
                      onCopyLink(item),
                  )
                }
              >
                <Link2 size={15} />
                Copy link
              </button>

              <button
                type="button"
                onClick={() =>
                  runAction(
                    () =>
                      onToggleStatus(item),
                  )
                }
              >
                <Ban size={15} />

                {item.status ===
                "active"
                  ? "Deactivate"
                  : "Activate"}
              </button>

              <button
                type="button"
                className="qr-card__menu-delete"
                onClick={() =>
                  runAction(
                    () =>
                      onDelete(item),
                  )
                }
              >
                <Trash2 size={15} />
                Delete
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="qr-card__preview">
        <QrPreview
          value={item.url}
          foreground={
            item.foreground
          }
          background={
            item.background
          }
          size={240}
        />
      </div>

      <div className="qr-card__content">
        <small>
          {item.category}
        </small>

        <h3>
          {item.name}
        </h3>

        <p>
          {item.url}
        </p>
      </div>

      <div className="qr-card__stats">
        <article>
          <Eye size={16} />

          <div>
            <small>
              Total scans
            </small>

            <strong>
              {item.scans.toLocaleString(
                "en-IN",
              )}
            </strong>
          </div>
        </article>

        <article>
          <Zap size={16} />

          <div>
            <small>
              Today
            </small>

            <strong>
              {item.todayScans}
            </strong>
          </div>
        </article>
      </div>

      <footer>
        <div>
          <small>
            Last scan
          </small>

          <strong>
            {item.lastScan}
          </strong>
        </div>

        <button
          type="button"
          onClick={() =>
            onOpen(item)
          }
        >
          Open
          <ChevronRight size={16} />
        </button>
      </footer>
    </article>
  );
}