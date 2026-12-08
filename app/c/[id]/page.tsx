import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getConversation, getItem } from "@/lib/demo-data";
import { ChatView } from "@/components/chat-view";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Chat", robots: { index: false } };

// shortcut: ?as=finder picks the viewer; real auth uses the owner session or the finder-token cookie.
export default function ChatPage({ params, searchParams }: PageProps<"/c/[id]">) {
  return (
    <Suspense fallback={<Skeleton className="mx-auto h-dvh w-full max-w-[480px]" />}>
      <Chat params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Chat({ params, searchParams }: PageProps<"/c/[id]">) {
  const conversation = getConversation((await params).id);
  if (!conversation) notFound();
  const viewer = (await searchParams).as === "finder" ? "finder" : "owner";
  return <ChatView conversation={conversation} itemName={getItem(conversation.itemId)?.name ?? "Item"} viewer={viewer} />;
}
