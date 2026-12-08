/**
 * Shared media of a conversation, derived from its messages (no separate media store, so it can never
 * disagree with the chat): photos/videos, files, and links found in message text. Pure; used by Shared
 * Media (screen 10), the Media Viewer (11), profiles (9, 13) and tests/media.test.ts.
 */
import type { ChatData, ID, ISODateString, Message } from '@/types/models';

export type PhotoEntry = {
  messageId: ID;
  senderId: ID;
  createdAt: ISODateString;
  uri: string;
  width: number;
  height: number;
  caption?: string;
};

export type FileEntry = { messageId: ID; senderId: ID; createdAt: ISODateString; name: string; size?: number };

export type LinkEntry = {
  /** Unique per message + url. */
  key: string;
  messageId: ID;
  createdAt: ISODateString;
  url: string;
  /** Host without `www.`, e.g. `example.com`. */
  domain: string;
  /** The message text around the link (no fetching: there is no network preview in this prototype). */
  text: string;
};

export type ChatMedia = { photos: PhotoEntry[]; files: FileEntry[]; links: LinkEntry[] };

const URL_PATTERN = /https?:\/\/[^\s<>"']+/g;
/** Trailing punctuation that is part of the sentence, not the URL. */
const TRAILING = /[).,!?؟،؛:]+$/;

export function extractLinks(text: string): string[] {
  return (text.match(URL_PATTERN) ?? []).map((url) => url.replace(TRAILING, ''));
}

export function linkDomain(url: string): string {
  const host = url.replace(/^https?:\/\//, '').split(/[/?#]/)[0] ?? url;
  return host.replace(/^www\./, '').toLowerCase();
}

/** Newest first, as Telegram lists shared media. */
export function selectChatMedia(messagesByChat: ChatData['messagesByChat'], chatId: ID): ChatMedia {
  const photos: PhotoEntry[] = [];
  const files: FileEntry[] = [];
  const links: LinkEntry[] = [];
  const list: readonly Message[] = messagesByChat[chatId] ?? [];
  for (let i = list.length - 1; i >= 0; i--) {
    const m = list[i];
    if (m.type === 'image' || m.type === 'video') {
      photos.push({
        messageId: m.id,
        senderId: m.senderId,
        createdAt: m.createdAt,
        uri: m.media.uri,
        width: m.media.width ?? 1080,
        height: m.media.height ?? 720,
        ...(m.text?.trim() ? { caption: m.text } : {}),
      });
    } else if (m.type === 'file') {
      files.push({ messageId: m.id, senderId: m.senderId, createdAt: m.createdAt, name: m.media.fileName ?? 'file', size: m.media.fileSize });
    }
    if (m.type !== 'service' && m.text) {
      for (const url of extractLinks(m.text)) {
        links.push({ key: `${m.id}-${url}`, messageId: m.id, createdAt: m.createdAt, url, domain: linkDomain(url), text: m.text });
      }
    }
  }
  return { photos, files, links };
}

/** Photos oldest → newest, for paging in the viewer (swipe left = newer). */
export function viewerPhotos(media: ChatMedia): PhotoEntry[] {
  return [...media.photos].reverse();
}
