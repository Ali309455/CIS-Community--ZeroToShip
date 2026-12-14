"use client";

import * as Dialog from "@radix-ui/react-alert-dialog";

/** A button that asks before doing something that cannot be undone. */
export function ConfirmButton({
  title,
  description,
  action,
  onConfirm,
  disabled,
  className,
  style,
  children,
}: {
  title: string;
  description: string;
  action: string;
  onConfirm: () => void;
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <button type="button" disabled={disabled} className={className} style={style}>
          {children}
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="pb-fade fixed inset-0 z-[70] bg-[rgba(3,10,22,0.6)]" />
        <Dialog.Content className="pb-dialog fixed left-1/2 top-1/2 z-[70] w-[calc(100vw-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 border bg-surface text-ink p-6 shadow-2xl">
          <Dialog.Title className="text-lg font-bold mb-2" style={{ fontFamily: "var(--font-display)" }}>
            {title}
          </Dialog.Title>
          <Dialog.Description className="text-sm leading-relaxed text-muted-text mb-6">{description}</Dialog.Description>
          <div className="flex justify-end gap-3">
            <Dialog.Cancel className="pb-btn pb-btn-line">Cancel</Dialog.Cancel>
            <Dialog.Action
              onClick={onConfirm}
              className="pb-btn"
              style={{ background: "#c4372f", color: "#fff" }}
            >
              {action}
            </Dialog.Action>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
