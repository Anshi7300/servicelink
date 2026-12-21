import { useEffect, useRef } from "react";

// Reusable "Are you sure?" popup. Esc key and clicking outside also cancel.
export default function ConfirmDialog({ open, title, message, confirmText = "Confirm", onConfirm, onCancel }) {
    const cancelRef = useRef(null);

    useEffect(() => {
        if (!open) return;
        cancelRef.current?.focus();
        const onKey = (e) => e.key === "Escape" && onCancel();
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [open, onCancel]);

    if (!open) return null;
    return (
        <div className="fixed inset-0 z-50 grid place-items-center p-4 bg-ink/60" onClick={onCancel}>
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="confirm-title"
                className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl"
                onClick={(e) => e.stopPropagation()}
            >
                <h2 id="confirm-title" className="text-xl font-bold">{title}</h2>
                <p className="mt-2 text-sm text-ink/70">{message}</p>
                <div className="mt-6 flex gap-3 justify-end">
                    <button ref={cancelRef} onClick={onCancel} className="px-4 py-2 rounded-lg border border-brand/30 font-medium">Cancel</button>
                    <button onClick={onConfirm} className="px-4 py-2 rounded-lg bg-marigold hover:bg-marigold-dark font-bold">{confirmText}</button>
                </div>
            </div>
        </div>
    );
}