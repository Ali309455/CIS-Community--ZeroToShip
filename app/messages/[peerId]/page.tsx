"use client";

import { useParams } from "next/navigation";
import { ThreadPane } from "@/components/messages/thread-pane";

export default function ConversationPage() {
  const { peerId } = useParams<{ peerId: string }>();
  return <ThreadPane peerId={peerId} />;
}
