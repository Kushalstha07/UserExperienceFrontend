import { useEffect, useState } from "react";

/**
 * Workspace notice for failed writes. The API client reports "ct-api-error"
 * with the server's own reason; this shows it for a few seconds so a
 * "Publish" that was not saved is never mistaken for one that was.
 */
export default function ApiNotice() {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let timer: number | undefined;
    const onError = (e: Event) => {
      setMessage((e as CustomEvent<string>).detail);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setMessage(null), 8000);
    };
    window.addEventListener("ct-api-error", onError);
    return () => {
      window.removeEventListener("ct-api-error", onError);
      window.clearTimeout(timer);
    };
  }, []);

  if (!message) return null;
  return (
    <div
      role="alert"
      style={{
        position: "fixed",
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 50,
        display: "flex",
        justifyContent: "center",
        padding: "0 16px 16px",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          pointerEvents: "auto",
          maxWidth: 640,
          width: "100%",
          background: "var(--error-tint)",
          color: "var(--error)",
          border: "1px solid var(--error)",
          borderRadius: 4,
          padding: "12px 16px",
          fontSize: 14,
          fontFamily: "var(--sans)",
          boxShadow: "0 4px 14px rgba(43, 33, 24, 0.12)",
        }}
      >
        <strong style={{ fontWeight: 600 }}>Not saved. </strong>
        {message}
      </div>
    </div>
  );
}
