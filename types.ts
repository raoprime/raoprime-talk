export enum AppMode {
  CONTACTS = 'CONTACTS',
  TEXT = 'TEXT',
  VOICE = 'VOICE'
}

export type ThemeMode = 'dark' | 'light' | 'system';

export type MainNavTab = 'chats' | 'thoughts' | 'calls' | 'experts' | 'docs';

export type ChatFilter = 'all' | 'unread' | 'favorites' | 'friends' | 'doctors' | 'experts' | 'docs' | 'groups' | 'archived';

export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
export type MediaType = 'photo' | 'video' | 'document' | 'voice';

export interface ChatAttachment {
  url: string;
  type: MediaType;
  name?: string;
  size?: string;
  duration?: string;
  mimeType?: string;
  attachmentContext?: string;
  base64Data?: string;
}

export interface ChatReplyTarget {
  id: string;
  senderName: string;
  text: string;
  mediaType?: MediaType;
  mediaUrl?: string;
}

export type MessageSource = 'text' | 'audio_call' | 'video_call';

export interface ChatMessage {
  id: string;
  conversationId?: string;
  personaId?: string;
  senderId?: string;
  senderName?: string;
  role?: 'user' | 'model';
  sender?: 'user' | 'ai' | 'model';
  source?: MessageSource;
  text: string;
  timestamp: Date | number;
  status?: MessageStatus;
  mediaType?: MediaType;
  mediaUrl?: string;
  mediaName?: string;
  mediaSize?: string;
  mediaDuration?: string;
  mimeType?: string;
  attachments?: ChatAttachment[];
  attachmentContext?: string;
  base64Data?: string;
  replyTo?: ChatReplyTarget;
  reactions?: Record<string, number>; // e.g. { '❤️': 2, '👍': 1 }
  isStarred?: boolean;
  isEdited?: boolean;
  transcript?: string;
  summary?: string;
  groundingMetadata?: any;
  statusText?: string;
}

export type UnifiedMessage = ChatMessage;

export interface AudioVisualizerProps {
  analyser: AnalyserNode | null;
  isActive: boolean;
  color: string;
}

export interface ClinicProfile {
  name: string;
  location: string;
  exactAddress: string;
  specialist: string;
  department: string;
  consultationFee: string;
  treatmentServiceFee: string;
  timings: string;
  availableDays: string;
  appointmentAvailability: string;
  mapDirections: string;
  phone: string;
  receptionContact: string;
  bookingLink: string;
  reschedulePolicy: string;
  consultationDuration: string;
  paymentMethods: string;
  testsAvailable: string;
  treatmentsOffered: string;
  documentsToBring: string;
  preparation: string;
  followUpPolicy: string;
  prescriptionSection: string;
  privacyInfo: string;
  accessibilityInfo: string;
  emergencyGuidance: string;
  sampleCollectionPolicy?: string;
  patientSelfCollectionFee?: string;
  doctorSampleCollectionFee?: string;
  isBeta: boolean;
}

export type PersonaVerbosity = "very-short" | "short" | "balanced" | "detailed";
export type PersonaFormality = "casual" | "neutral" | "professional";

export interface PersonaBehavior {
  speakingStyle?: string;
  warmth?: number;
  energy?: number;
  verbosity?: PersonaVerbosity;
  formality?: PersonaFormality;
  relationshipStyle?: string;
  languageStyle?: string;
  openingStyle?: string;
}

export interface Persona {
  id: string;
  name: string;
  role: string;
  description: string;
  systemInstruction: string;
  avatar: string; // URL for the image
  fallbackAvatar?: string; // Fallback URL if primary fails
  color: string; // Tailwind gradient classes
  voiceName: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr' | 'Aoede' | 'Achernar' | 'Ursa' | string;
  avatarColor: string; // Hex for visualizer
  behavior?: PersonaBehavior;
  isVerified?: boolean;
  useThinking?: boolean;
  useSearch?: boolean;
  department?: 'medical' | 'enjoy' | 'education' | 'bhaichara' | 'leaders' | 'tech' | 'career' | 'finance' | 'fitness' | 'legal' | 'creative' | 'business' | 'lifestyle' | string;
  departmentName?: string;
  departmentIcon?: string;
  starterPrompts?: string[];
  expertise?: string[];
  disclaimer?: string;
  isCustom?: boolean;
  clinicProfile?: ClinicProfile;
  modelProvider?: 'gemini' | 'deepseek';
  dailyLimit?: number;
  badgeTier?: 'blue' | 'gold';
}

export interface ChatMeta {
  isPinned?: boolean;
  isMuted?: boolean;
  isArchived?: boolean;
  isFavorite?: boolean;
  unreadCount?: number;
  lastMessageText?: string;
  lastMessageTime?: Date;
  lastMessageSender?: 'user' | 'model';
}

export interface IncomingCallRequest {
  personaId: string;
  type: 'audio' | 'video';
  reason?: string;
}

export interface IncomingCallData {
  id: string;
  personaId: string;
  persona: Persona;
  type: 'audio' | 'video';
  reason?: string;
  timestamp: number;
}

export interface CallLogItem {
  id: string;
  personaId: string;
  personaName: string;
  personaAvatar: string;
  personaRole: string;
  type: 'voice' | 'video' | 'together';
  direction: 'incoming' | 'outgoing' | 'missed';
  status?: 'answered' | 'declined' | 'missed' | 'outgoing';
  timestamp: Date;
  duration?: string;
  reason?: string;
}

export interface StatusUpdate {
  id: string;
  personaId: string;
  personaName: string;
  personaAvatar: string;
  personaRole: string;
  content: string;
  mediaUrl?: string;
  timestamp: Date;
  likesCount: number;
  isLiked?: boolean;
  hasSeen?: boolean;
}

export interface AiGroup {
  id: string;
  name: string;
  description: string;
  avatar: string;
  memberPersonaIds: string[];
  createdAt: Date;
  lastMessageText?: string;
  lastMessageTime?: Date;
}

export interface UploadedDocument {
  id: string;
  filename: string;
  fileSize?: number;
  size?: number;
  pageCount?: number;
  uploadDate?: number;
  uploadedAt?: string;
  dataUrl: string; // Base64 data
  indexState?: 'uploading' | 'understanding' | 'indexing' | 'ready' | 'error';
  summary?: string;
  errorMessage?: string;
  mimeType: string;
}

export type SharedItemType = 'document' | 'image' | 'text';
export interface SharedItem {
  id: string;
  type: SharedItemType;
  title: string;
  content?: string;
  document?: UploadedDocument;
  activePage?: number;
}
