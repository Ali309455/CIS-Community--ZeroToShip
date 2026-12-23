import { MessageSquare } from "lucide-react";

export default function MessagesPage() {
  return (
    <div className="flex min-h-[18rem] flex-1 flex-col items-center justify-center px-6 py-12 text-center">
      <MessageSquare size={26} className="mb-3 text-muted-text" />
      <p className="font-bold">Select a conversation</p>
      <p className="mt-1 max-w-xs text-sm text-muted-text">
        Choose a teammate on the left to read and reply. Only the two of you can see it.
      </p>
    </div>
  );
}
