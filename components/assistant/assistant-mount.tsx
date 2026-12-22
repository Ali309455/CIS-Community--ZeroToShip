"use client";

import dynamic from "next/dynamic";
import { useAuth } from "@/providers/auth-provider";

const AssistantWidget = dynamic(
  () => import("@/components/assistant/assistant-widget").then((mod) => mod.AssistantWidget),
  { ssr: false },
);

export function AssistantMount() {
  const { profile } = useAuth();
  if (!profile) return null;
  return <AssistantWidget key={profile.id} profile={profile} />;
}
