import QRCode from "qrcode";
import {
  useEffect,
  useState,
} from "react";

type QrPreviewProps = {
  value: string;
  foreground: string;
  background: string;
  size?: number;
  className?: string;
};

export function QrPreview({
  value,
  foreground,
  background,
  size = 220,
  className = "",
}: QrPreviewProps) {
  const [dataUrl, setDataUrl] =
    useState("");

  const [isLoading, setIsLoading] =
    useState(true);

  useEffect(() => {
    let active = true;

    setIsLoading(true);

    QRCode.toDataURL(
      value ||
        "https://www.aigonicai.com",
      {
        width: size,
        margin: 2,
        errorCorrectionLevel: "H",
        color: {
          dark: foreground,
          light: background,
        },
      },
    )
      .then((url) => {
        if (!active) {
          return;
        }

        setDataUrl(url);
        setIsLoading(false);
      })
      .catch(() => {
        if (!active) {
          return;
        }

        setDataUrl("");
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [
    value,
    foreground,
    background,
    size,
  ]);

  return (
    <div
      className={`qr-preview ${className}`}
    >
      {isLoading ? (
        <div className="qr-preview__loading">
          Generating QR...
        </div>
      ) : dataUrl ? (
        <img
          src={dataUrl}
          alt="QR code preview"
        />
      ) : (
        <div className="qr-preview__error">
          Unable to generate QR.
        </div>
      )}
    </div>
  );
}