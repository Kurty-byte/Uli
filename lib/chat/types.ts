export type ConversationStatus = "open" | "returned" | "closed";
export type ChatViewer = "owner" | "finder";

export type ChatMessageDTO = {
  id: number;
  sender: ChatViewer;
  body: string | null;
  photoUrl: string | null;
  lat: number | null;
  lng: number | null;
  locationAccuracyM: number | null;
  createdAt: string;
};

export type ChatThreadData = {
  conversationId: string;
  tagCode: string;
  itemId: string | null;
  itemName: string;
  itemPhotoUrl: string | null;
  itemLost: boolean;
  status: ConversationStatus;
  blocked: boolean;
  thankYouNote: string | null;
  viewer: ChatViewer;
  messages: ChatMessageDTO[];
};

export type InboxConversationRow = {
  id: string;
  tagCode: string;
  itemId: string | null;
  itemName: string;
  itemPhotoUrl: string | null;
  status: ConversationStatus;
  blocked: boolean;
  unread: boolean;
  lastMessageAt: string;
  lastMessageSender: ChatViewer | null;
  lastMessagePreview: string;
};
