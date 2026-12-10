import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getChatThread } from "@/lib/chat/data";
import { ChatView } from "@/components/chat-view";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Chat", robots: { index: false } };

function ChatPageSkeleton() {
  return (
    <div
      className="flex h-dvh w-full flex-col bg-background sm:mx-auto sm:my-4 sm:h-[calc(100dvh-2rem)] sm:max-w-[560px] sm:overflow-hidden sm:rounded-xl sm:border sm:shadow-md dark:sm:shadow-none"
      aria-hidden="true"
    >
      <div className="flex items-center gap-3 border-b bg-card px-3 py-2.5">
        <Skeleton className="size-10 shrink-0 rounded-md" />
        <div className="flex flex-1 flex-col gap-1.5">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
        <Skeleton className="h-9 w-24 rounded-md" />
      </div>
      <div className="flex flex-1 flex-col gap-4 p-4">
        <Skeleton className="mx-auto h-7 w-64 rounded-full" />
        <Skeleton className="h-14 w-3/4 rounded-2xl rounded-bl-sm" />
        <Skeleton className="h-12 w-2/3 self-end rounded-2xl rounded-br-sm" />
        <Skeleton className="h-16 w-3/5 rounded-2xl rounded-bl-sm" />
      </div>
      <div className="border-t bg-card p-3">
        <Skeleton className="h-11 w-full rounded-full" />
      </div>
    </div>
  );
}

export default function ChatPage({ params }: PageProps<"/c/[id]">) {
  return (
    <Suspense fallback={<ChatPageSkeleton />}>
      <Chat params={params} />
    </Suspense>
  );
}

async function Chat({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const thread = await getChatThread(id);
  if (!thread) notFound();
  return <ChatView thread={thread} />;
}
