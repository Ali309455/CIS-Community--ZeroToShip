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
        <Dialog.Overlay className="pb-fade fixed inset-0 z-[70] bg-[rgba(0,32,72,0.55)]" />
        <Dialog.Content className="pb-dialog fixed left-1/2 top-1/2 z-[70] w-[calc(100vw-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-6 shadow-2xl">
          <Dialog.Title className="text-lg font-bold mb-2" style={{ fontFamily: "var(--font-display)" }}>
            {title}
          </Dialog.Title>
          <Dialog.Description className="text-sm leading-relaxed text-muted-text mb-6">{description}</Dialog.Description>
          <div className="flex justify-end gap-3">
            <Dialog.Cancel className="px-4 py-2 rounded-lg border text-sm font-medium cursor-pointer">Cancel</Dialog.Cancel>
            <Dialog.Action
              onClick={onConfirm}
              className="px-4 py-2 rounded-lg text-sm font-semibold text-white cursor-pointer"
              style={{ background: "var(--alert)" }}
            >
              {action}
            </Dialog.Action>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
