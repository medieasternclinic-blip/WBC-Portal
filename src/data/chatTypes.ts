import type { Timestamp } from 'firebase/firestore';

export type ChatTab =
  | 'home'
  | 'chats'
  | 'contacts'
  | 'groups'
  | 'downloads'
  | 'notifications'
  | 'profile'
  | 'settings'
  | 'help'
  | 'admin';

export type AvailabilityStatus = 'online' | 'away' | 'busy' | 'offline';
export type AccountStatus = 'active' | 'suspended';
export type ConversationType = 'direct' | 'group';
export type MessageType = 'text' | 'file';
export type MessageDeliveryStatus = 'sent' | 'delivered' | 'read';
export type NotificationType = 'message' | 'group_add' | 'file' | 'system';
export type ReportTargetType = 'user' | 'message' | 'file' | 'group';
export type ReportStatus = 'open' | 'reviewed' | 'resolved' | 'dismissed';
export type GlobalChatRoomId =
  | 'general'
  | 'trade-export'
  | 'investors-jv'
  | 'live-exhibition-marketplace'
  | 'general-services'
  | 'franchise-partners'
  | 'chambers-mou'
  | 'seeking-jobs'
  | 'seeking-life-partner'
  | 'events-expo'
  | 'women-youth'
  | 'student-internships'
  | 'membership-vip'
  | 'ambassadors-coordinators'
  | 'advertising-media'
  | 'wbc-administration'
  | 'wbc-info-desk'
  | 'it-department';

export type ChatRoomCategory = 'business' | 'community' | 'official';

export const CHAT_ROOM_CATEGORIES: { id: ChatRoomCategory; label: string }[] = [
  { id: 'business', label: 'Business & Trade' },
  { id: 'community', label: 'Careers, Events & Community' },
  { id: 'official', label: 'Official WBC Desks & Programs' },
];

export interface GlobalChatRoomMeta {
  id: GlobalChatRoomId;
  name: string;
  category: ChatRoomCategory;
  shortDesc: string;
  welcomeText: string;
}

export const GLOBAL_CHAT_ROOMS: GlobalChatRoomMeta[] = [
  {
    id: 'general',
    name: 'Global Business Lounge',
    category: 'business',
    shortDesc: 'Open networking for all WBC members worldwide',
    welcomeText:
      'Welcome to the official WBC International Global Business Lounge. Introduce your business, share your country, and connect with members worldwide.',
  },
  {
    id: 'trade-export',
    name: 'Trade & Export Hub',
    category: 'business',
    shortDesc: 'Import/export leads, suppliers & B2B buyers',
    welcomeText:
      'Post verified product inquiries, export offers, sourcing requests, and wholesale trade leads here.',
  },
  {
    id: 'investors-jv',
    name: 'Investors & JV Desk',
    category: 'business',
    shortDesc: 'Country/City JVs, projects & funding discussions',
    welcomeText:
      'Connect with project owners, strategic partners, and international investors exploring Country & City joint ventures.',
  },
  {
    id: 'live-exhibition-marketplace',
    name: 'Live Exhibition Marketplace',
    category: 'business',
    shortDesc: 'Virtual expo stalls, Global Mart & exhibitor deals',
    welcomeText:
      'Welcome to the Live Exhibition Marketplace lounge. Showcase expo stalls, share product offers, request quotes, and connect directly with buyers and exhibitors.',
  },
  {
    id: 'general-services',
    name: 'General Services',
    category: 'business',
    shortDesc: 'Consultancy, logistics, legal & business services',
    welcomeText:
      'Offer or request verified professional and general services including legal, accounting, logistics, marketing, visas, and consultancy.',
  },
  {
    id: 'franchise-partners',
    name: 'Franchise & Corporate Partners',
    category: 'business',
    shortDesc: 'Franchise sales, discount cards & partner offers',
    welcomeText:
      'Discuss selling your company franchise, global brand expansion, and 5%–20% WBC Membership Discount Card corporate partnerships.',
  },
  {
    id: 'chambers-mou',
    name: 'Chambers & MOU Desk',
    category: 'business',
    shortDesc: 'Chambers of Commerce, Business Councils & MOUs',
    welcomeText:
      'Connect with Chambers of Commerce, Business Councils, and Women’s Chambers exploring bilateral MOUs and institutional collaboration.',
  },
  {
    id: 'seeking-jobs',
    name: 'Seeking Jobs',
    category: 'community',
    shortDesc: 'Job seekers, employers & international hiring',
    welcomeText:
      'Welcome to the Seeking Jobs lounge. Candidates can share their skills and target roles, and employers can post verified openings.',
  },
  {
    id: 'seeking-life-partner',
    name: 'Seeking Life Partner',
    category: 'community',
    shortDesc: 'Respectful matrimonial introductions for families',
    welcomeText:
      'Welcome to the Seeking Life Partner lounge. Please communicate respectfully and keep personal contact details private until moved to Direct Chat.',
  },
  {
    id: 'events-expo',
    name: 'Events & Global Expo',
    category: 'community',
    shortDesc: 'Leadership Conference, competitions & Global Expo',
    welcomeText:
      'Get updates and network around the World Business Leadership Competition, Conference & Seminar, awards, and 50-category Global Expo.',
  },
  {
    id: 'women-youth',
    name: 'Women & Youth Forum',
    category: 'community',
    shortDesc: 'Women entrepreneurs & young leaders collaboration',
    welcomeText:
      'Dedicated collaboration space for Women 100%, student innovators, mentors, and youth leaders.',
  },
  {
    id: 'student-internships',
    name: 'Student Internships & Innovation',
    category: 'community',
    shortDesc: '3/6-month internships & startup innovation forum',
    welcomeText:
      'Connect students, recent graduates, mentors, and investors through the Global Student Internship Program and Student Innovation Forum.',
  },
  {
    id: 'membership-vip',
    name: 'Membership & VIP Desk',
    category: 'official',
    shortDesc: '5 cards, Presidential VIP, QR verify & referrals',
    welcomeText:
      'Discuss 2027 Membership Cards, Presidential VIP Membership, digital QR verification, renewals, and the 10%–15% Member Referral Bonus Program.',
  },
  {
    id: 'ambassadors-coordinators',
    name: 'Ambassadors & Coordinators',
    category: 'official',
    shortDesc: 'Global Ambassadors & City Coordinators network',
    welcomeText:
      'Official coordination lounge for Global Business & Society Ambassadors (44 sectors) and City Coordinators across 100 target countries.',
  },
  {
    id: 'advertising-media',
    name: 'Advertising & TO LET Ads',
    category: 'official',
    shortDesc: 'Front-page flyers, banners & 10s video ad bookings',
    welcomeText:
      'Inquire about Small, Medium, and Large TO LET Flyers, Public Announcements, Business Class Videos, and Executive Class 10s Video Ad slots.',
  },
  {
    id: 'wbc-administration',
    name: 'WBC Administration',
    category: 'official',
    shortDesc: 'Official coordination with WBC Administration',
    welcomeText:
      'Official lounge for WBC Administration notices, membership coordination, and administrative inquiries.',
  },
  {
    id: 'wbc-info-desk',
    name: 'WBC Info Desk',
    category: 'official',
    shortDesc: 'General help, membership info & event guidance',
    welcomeText:
      'Need help with memberships, cards, certificates, expos, or programs? Ask the WBC Info Desk team here for guidance.',
  },
  {
    id: 'it-department',
    name: 'IT Department',
    category: 'official',
    shortDesc: 'Technical support, portal issues & digital help',
    welcomeText:
      'Official WBC IT Department lounge. Report portal issues, account login questions, virtual booth setup help, or technical feedback here.',
  },
];

export type GlobalRoomReactionKey = 'like' | 'heart' | 'handshake' | 'rocket' | 'fire' | 'check';

export const ROOM_REACTIONS: { key: GlobalRoomReactionKey; emoji: string; label: string }[] = [
  { key: 'like', emoji: '👍', label: 'Like' },
  { key: 'heart', emoji: '❤️', label: 'Support' },
  { key: 'handshake', emoji: '🤝', label: 'Deal' },
  { key: 'rocket', emoji: '🚀', label: 'Great' },
  { key: 'fire', emoji: '🔥', label: 'Hot' },
  { key: 'check', emoji: '✅', label: 'Done' },
];

export const ROOM_EMOJI_PICKER = [
  '👍', '🤝', '✅', '🚀', '🔥', '❤️', '🙏', '🎉', '💼', '🌍', '📈', '💰',
];

export const QUICK_BUSINESS_TEMPLATES: { label: string; text: string }[] = [
  { label: 'Welcome', text: 'Assalam-o-Alaikum & welcome to this WBC International Lounge! 🤝' },
  { label: 'B2B Offer', text: 'We are looking for verified B2B buyers and distribution partners. Please connect via DM for details.' },
  { label: 'JV Inquiry', text: 'Open for strategic Joint Venture & investment collaboration. Happy to discuss project details privately.' },
  { label: 'Share Info', text: 'Interested! Please share your company profile and contact details in Direct Chat. ✅' },
];

export function getQuickTemplatesForRoom(roomId: GlobalChatRoomId): { label: string; text: string }[] {
  switch (roomId) {
    case 'seeking-jobs':
      return [
        { label: 'Job Seeker', text: 'Assalam-o-Alaikum! I am actively seeking opportunities. Role & Country: [Specify]. Happy to share my CV in Direct Chat.' },
        { label: 'Hiring Now', text: 'We are hiring! Position: [Title] | Location: [City/Remote]. Interested candidates please message me privately.' },
        { label: 'Share CV', text: 'Thank you for posting. Please share your updated CV via Direct Chat for review. ✅' },
        { label: 'Shortlisted', text: 'Your profile looks relevant. Let us continue the interview discussion in Direct Chat.' },
      ];
    case 'seeking-life-partner':
      return [
        { label: 'Respectful Intro', text: 'Assalam-o-Alaikum. Seeking a suitable family match. Basic details: Age [ ], Education [ ], City/Country [ ]. Please DM for family contact.' },
        { label: 'Family Inquiry', text: 'We are interested in learning more. Kindly share further family details respectfully in Direct Chat.' },
        { label: 'Privacy Reminder', text: 'Please avoid sharing phone numbers or private photos publicly; continue verified family discussions in Direct Chat.' },
      ];
    case 'general-services':
      return [
        { label: 'Offer Service', text: 'We provide verified professional services in [Category]. Available for local & international clients. DM for a quote.' },
        { label: 'Need Service', text: 'Looking for a reliable service provider for [Requirement] in [Country/City]. Please share your profile.' },
        { label: 'Request Quote', text: 'Interested in your services. Please share rates and timeline via Direct Chat. ✅' },
      ];
    case 'live-exhibition-marketplace':
      return [
        { label: 'Stall Promo', text: 'Visit our virtual exhibition stall! Featured products: [Products]. Message us for catalogue & wholesale pricing.' },
        { label: 'Buyer RFQ', text: 'Looking to source [Product] in bulk for [Country]. Exhibitors please share MOQ and CIF/FOB pricing.' },
        { label: 'Book Meeting', text: 'Would like to schedule a B2B meeting regarding your exhibition stall. Please connect via Direct Chat.' },
      ];
    case 'franchise-partners':
      return [
        { label: 'Franchise Offer', text: 'We are expanding our brand through franchise partners in [Countries/Cities]. DM for investment & terms.' },
        { label: 'Discount Partner', text: 'Interested in joining the WBC Discount Card network with [5%–20%] member benefits.' },
      ];
    case 'chambers-mou':
      return [
        { label: 'MOU Proposal', text: 'Representing [Chamber/Council Name] in [Country]. Interested in exploring an MOU with WBC International.' },
        { label: 'Delegation', text: 'Coordinating an upcoming business delegation and B2B meetup. Let us connect via Direct Chat.' },
      ];
    case 'events-expo':
      return [
        { label: 'Expo Inquiry', text: 'Interested in booking a stall or participating in the upcoming WBC Global Expo. Please share details.' },
        { label: 'Conference', text: 'Looking forward to the World Business Leadership Conference & Seminar! Who else is attending?' },
      ];
    case 'student-internships':
      return [
        { label: 'Internship', text: 'Assalam-o-Alaikum! Student/graduate seeking a 3 or 6-month internship in [Field]. Mode: [Online/Hybrid/Onsite].' },
        { label: 'Startup Pitch', text: 'Sharing a student innovation idea for the Investor Forum. Looking for mentors or seed collaboration.' },
      ];
    case 'membership-vip':
      return [
        { label: 'VIP Inquiry', text: 'Please guide me on Presidential VIP Membership benefits, verification, and activation steps.' },
        { label: 'Referral Info', text: 'Query regarding the Member Referral & Bonus Program (10%–15% commission & 10-member bonus).' },
      ];
    case 'ambassadors-coordinators':
      return [
        { label: 'Ambassador', text: 'Interested in applying as a Global Ambassador for [Sector] representing [Country/City].' },
        { label: 'Coordinator', text: 'Representing [City, Country] as a City Coordinator inquiry. Ready to collaborate with WBC.' },
      ];
    case 'advertising-media':
      return [
        { label: 'Book Ad Slot', text: 'Interested in booking a [Small Flyer / Medium Flyer / Large Flyer / Business Video / Executive Video] slot on www.wbcintl.com.' },
        { label: 'Ad Details', text: 'Please share artwork dimensions and scheduling details for homepage advertising slots.' },
      ];
    case 'wbc-administration':
      return [
        { label: 'Official Inquiry', text: 'Assalam-o-Alaikum Administration team, I would like assistance regarding [Subject]. Country: [ ].' },
        { label: 'Acknowledged', text: 'Thank you for reaching out. Our administration desk has noted your message and will follow up shortly. ✅' },
      ];
    case 'wbc-info-desk':
      return [
        { label: 'Membership Info', text: 'Assalam-o-Alaikum Info Desk, please guide me on membership registration and verification requirements.' },
        { label: 'Event Guidance', text: 'Can you share the latest schedule and participation details for upcoming WBC events & expos?' },
        { label: 'Follow Up', text: 'Thank you for your query. Please share your registered name/email via Direct Chat so we can assist you faster.' },
      ];
    case 'it-department':
      return [
        { label: 'Report Issue', text: 'Hello IT Team, I am experiencing an issue on [Page/Feature]. Device: [Mobile/Desktop]. Kindly assist.' },
        { label: 'Account Help', text: 'Need technical support with login / profile / digital card verification. Please guide.' },
        { label: 'Ticket Noted', text: 'Received! Our IT team is reviewing this issue and will update you here shortly. ✅' },
      ];
    default:
      return QUICK_BUSINESS_TEMPLATES;
  }
}

export interface GlobalRoomMessageRecord {
  id: string;
  roomId: GlobalChatRoomId;
  senderUid: string;
  senderName: string;
  senderPhotoUrl: string;
  senderCountry: string;
  senderDesignation: string;
  text: string;
  isDeleted: boolean;
  readByUids?: string[];
  reactions?: Partial<Record<GlobalRoomReactionKey, string[]>>;
  replyToId?: string;
  replyToSender?: string;
  replyToText?: string;
  isPinned?: boolean;
  isEdited?: boolean;
  voiceNoteId?: string;
  voiceMime?: string;
  voiceDurationSec?: number;
  voiceSizeBytes?: number;
  fileId?: string;
  fileName?: string;
  fileMime?: string;
  fileSize?: number;
  fileUrl?: string;
  fileStoragePath?: string;
  fileProvider?: 'storage' | 'firestore';
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface ChatUserPublic {
  uid: string;
  displayName: string;
  photoUrl: string;
  country: string;
  companyName: string;
  designation: string;
  about: string;
  availability: AvailabilityStatus;
  lastSeenAt: Timestamp | null;
  status: AccountStatus;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface ChatUserPrivate {
  email: string;
  notifyInApp: boolean;
  notifySound: boolean;
  notifyPreview: boolean;
  showReadReceipts: boolean;
  showOnlineStatus: boolean;
  updatedAt: Timestamp | null;
}

export interface ConversationRecord {
  id: string;
  type: ConversationType;
  name: string;
  description: string;
  createdByUid: string;
  memberUids: string[];
  adminUids: string[];
  lastMessageText: string;
  lastMessageAt: Timestamp | null;
  lastMessageSenderUid: string;
  lastMessageType: MessageType;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface ChatMessageRecord {
  id: string;
  senderUid: string;
  senderName: string;
  type: MessageType;
  text: string;
  fileId: string;
  fileName: string;
  fileMime: string;
  fileSize: number;
  fileUrl?: string;
  fileStoragePath?: string;
  fileProvider?: 'storage' | 'firestore';
  status: MessageDeliveryStatus;
  readByUids: string[];
  isDeleted: boolean;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface ChatReadStateRecord {
  uid: string;
  lastReadAt: Timestamp | null;
}

export interface ChatFileRecord {
  id: string;
  conversationId: string;
  uploaderUid: string;
  uploaderName: string;
  allowedUids: string[];
  fileName: string;
  mimeType: string;
  ext: string;
  sizeBytes: number;
  chunkCount: number;
  fileUrl?: string;
  storagePath?: string;
  fileProvider?: 'storage' | 'firestore';
  isDeleted: boolean;
  createdAt: Timestamp | null;
}

export interface ChatNotificationRecord {
  id: string;
  recipientUid: string;
  senderUid: string;
  senderName: string;
  conversationId: string;
  type: NotificationType;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: Timestamp | null;
}

export interface ChatReportRecord {
  id: string;
  reporterUid: string;
  reporterName: string;
  targetType: ReportTargetType;
  targetId: string;
  conversationId: string;
  reason: string;
  details: string;
  status: ReportStatus;
  adminNote: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface AdminRegistryRecord {
  uid: string;
  displayName: string;
  role: 'admin';
  grantedByUid: string;
  createdAt: Timestamp | null;
}

export interface ChatPlatformStats {
  totalUsers: number;
  activeUsers: number;
  suspendedUsers: number;
  totalConversations: number;
  totalFiles: number;
  openReports: number;
}

export type ChatCallMode = 'audio' | 'video';
export type ChatCallStatus = 'ringing' | 'answered' | 'declined' | 'ended' | 'missed';

export interface ChatCallRecord {
  id: string;
  conversationId: string;
  callerUid: string;
  callerName: string;
  callerPhotoUrl: string;
  calleeUid: string;
  calleeName: string;
  participantUids: string[];
  mode: ChatCallMode;
  status: ChatCallStatus;
  offer: string;
  answer: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

/** Max file size for free-tier Firestore chunked fallback (700 KB). */
export const MAX_CHAT_FILE_BYTES = 716_800;
/** Max file size for Firebase Storage cloud uploads (100 MB, any file type). */
export const MAX_LARGE_FILE_BYTES = 100 * 1024 * 1024;
/** Max audio size for free-tier Community voice notes (500 KB). */
export const MAX_ROOM_VOICE_BYTES = 500_000;
/** Max base64 characters per chunk doc (safe well below 1 MB Firestore limit). */
export const FILE_CHUNK_CHARS = 200_000;

export const ALLOWED_FILE_EXTENSIONS: Record<string, string> = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
};

export const FILE_INPUT_ACCEPT =
  '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.webp,.gif';

export const BOOTSTRAPPED_ADMIN_EMAILS = [
  'wbcisd@gmail.com',
  'drabufrazpk@gmail.com',
];

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatRelativeTime(ts: Timestamp | null | undefined): string {
  if (!ts) return '';
  const date = typeof ts.toDate === 'function' ? ts.toDate() : new Date(Number(ts));
  const diffMs = Date.now() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  if (diffSec < 45) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  if (diffSec < 86400 * 7) {
    return date.toLocaleDateString([], { weekday: 'short' });
  }
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export function formatFullDateTime(ts: Timestamp | null | undefined): string {
  if (!ts) return '—';
  const date = typeof ts.toDate === 'function' ? ts.toDate() : new Date(Number(ts));
  return date.toLocaleString([], {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function isPreviewableImage(mimeType: string): boolean {
  return ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes((mimeType || '').toLowerCase());
}

export function isPreviewablePdf(mimeType: string): boolean {
  return (mimeType || '').toLowerCase() === 'application/pdf';
}

export function isPreviewableVideo(mimeType: string): boolean {
  return ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'].includes(
    (mimeType || '').toLowerCase()
  );
}

export function isPreviewableAudio(mimeType: string): boolean {
  return [
    'audio/mpeg',
    'audio/mp3',
    'audio/wav',
    'audio/ogg',
    'audio/webm',
    'audio/mp4',
    'audio/x-m4a',
    'audio/aac',
  ].includes((mimeType || '').toLowerCase());
}

export function isSafeInlinePreviewMime(mimeType: string): boolean {
  return (
    isPreviewableImage(mimeType) ||
    isPreviewablePdf(mimeType) ||
    isPreviewableVideo(mimeType) ||
    isPreviewableAudio(mimeType)
  );
}

export function sanitizeFileName(raw: string, fallback = 'attachment'): string {
  const cleaned = (raw || '')
    .replace(/[\\/\u0000-\u001f\u007f<>:"|?*]/g, '_')
    .trim()
    .slice(0, 200);
  return cleaned || fallback;
}

export function extractSafeExtension(fileName: string): string {
  const base = (fileName || '').split('/').pop() || '';
  const idx = base.lastIndexOf('.');
  if (idx <= 0 || idx === base.length - 1) return 'file';
  const rawExt = base.slice(idx + 1).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20);
  return rawExt || 'file';
}

export function getSafeMimeType(file: File, ext: string): string {
  const fromAllowed = ALLOWED_FILE_EXTENSIONS[ext];
  if (fromAllowed) return fromAllowed;
  const raw = (file.type || '').trim().toLowerCase().slice(0, 140);
  if (/^[a-z0-9][a-z0-9!#$&^_.+-]*\/[a-z0-9][a-z0-9!#$&^_.+-]*$/i.test(raw)) {
    return raw;
  }
  const extraMap: Record<string, string> = {
    mp4: 'video/mp4',
    webm: 'video/webm',
    mov: 'video/quicktime',
    avi: 'video/x-msvideo',
    mkv: 'video/x-matroska',
    mp3: 'audio/mpeg',
    wav: 'audio/wav',
    ogg: 'audio/ogg',
    m4a: 'audio/mp4',
    aac: 'audio/aac',
    txt: 'text/plain',
    csv: 'text/csv',
    zip: 'application/zip',
    rar: 'application/vnd.rar',
    '7z': 'application/x-7z-compressed',
    json: 'application/json',
    apk: 'application/vnd.android.package-archive',
  };
  return extraMap[ext] || 'application/octet-stream';
}

export function getFileCategory(
  mimeType: string,
  ext: string
): 'pdf' | 'image' | 'word' | 'excel' | 'ppt' | 'video' | 'audio' | 'archive' | 'other' {
  const mime = (mimeType || '').toLowerCase();
  const cleanExt = (ext || '').toLowerCase();
  if (mime === 'application/pdf' || cleanExt === 'pdf') return 'pdf';
  if (isPreviewableImage(mime) || ['jpg', 'jpeg', 'png', 'webp', 'gif', 'heic', 'bmp'].includes(cleanExt)) return 'image';
  if (isPreviewableVideo(mime) || ['mp4', 'webm', 'mov', 'avi', 'mkv', 'm4v'].includes(cleanExt)) return 'video';
  if (isPreviewableAudio(mime) || ['mp3', 'wav', 'ogg', 'm4a', 'aac', 'flac'].includes(cleanExt)) return 'audio';
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(cleanExt) || mime.includes('zip') || mime.includes('compressed') || mime.includes('rar')) return 'archive';
  if (cleanExt === 'doc' || cleanExt === 'docx' || mime.includes('word')) return 'word';
  if (cleanExt === 'xls' || cleanExt === 'xlsx' || cleanExt === 'csv' || mime.includes('excel') || mime.includes('spreadsheet')) return 'excel';
  if (cleanExt === 'ppt' || cleanExt === 'pptx' || mime.includes('powerpoint') || mime.includes('presentation')) return 'ppt';
  return 'other';
}
