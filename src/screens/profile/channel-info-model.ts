/** Pure view model for Channel Information (screen 17). Node-tested (tests/channels.test.ts). */
import { ME_ID, type ChannelChat, type ChannelInfo } from '@/types/models';
import { pluralAr, SUBSCRIBERS } from '@/utils/plural-ar';
import { isolateNumberGroups, isRtlText, ltrIsolate, RLM } from '@/utils/rtl';

export type ChannelInfoModel = {
  title: string;
  plainTitle: string;
  subtitle: string;
  description?: string;
  /** Sample public link, LTR-isolated for the RTL card. */
  link: string;
  /** The same link without marks (accessibility, copying). */
  plainLink: string;
  muted: boolean;
  verified: boolean;
  amOwner: boolean;
};

export function buildChannelInfo(chat: ChannelChat, channel: ChannelInfo): ChannelInfoModel {
  const description = channel.description?.trim();
  const plainLink = `t.me/${channel.username}`;
  return {
    title: isolateNumberGroups(chat.title),
    plainTitle: chat.title,
    subtitle: pluralAr(channel.subscriberCount, SUBSCRIBERS),
    ...(description ? { description: isRtlText(description) ? RLM + isolateNumberGroups(description) : description } : {}),
    link: ltrIsolate(plainLink),
    plainLink,
    muted: chat.isMuted,
    verified: chat.isVerified ?? false,
    amOwner: channel.ownerId === ME_ID,
  };
}
