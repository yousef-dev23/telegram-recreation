/**
 * Bundled sample images (assets/images/CREDITS.md: Unsplash photos via Lorem Picsum, Unsplash License).
 * The store keeps string keys (`asset:media/<key>`, `asset:avatar/<key>`), never `require()` numbers,
 * because bundled asset numbers can change between builds. Resolve keys here.
 */
/** A bundled module id (from `require`) or a remote/local URI. Accepted by expo-image and RN Image. */
export type ImageRef = number | { uri: string };

const MEDIA: Record<string, number> = {
  'canal-town': require('@/assets/images/media/canal-town.jpg'),
  'coast-forest': require('@/assets/images/media/coast-forest.jpg'),
  'coffee-cup': require('@/assets/images/media/coffee-cup.jpg'),
  'green-hills': require('@/assets/images/media/green-hills.jpg'),
  'pelican-pier': require('@/assets/images/media/pelican-pier.jpg'),
  'pink-flowers': require('@/assets/images/media/pink-flowers.jpg'),
  'puppies-grass': require('@/assets/images/media/puppies-grass.jpg'),
  'salad-bowl': require('@/assets/images/media/salad-bowl.jpg'),
  'snowy-mountains': require('@/assets/images/media/snowy-mountains.jpg'),
  'sunset-field': require('@/assets/images/media/sunset-field.jpg'),
  'tea-pot': require('@/assets/images/media/tea-pot.jpg'),
  'vintage-camera': require('@/assets/images/media/vintage-camera.jpg'),
};

const AVATARS: Record<string, number> = {
  bear: require('@/assets/images/avatars/bear.jpg'),
  'design-desk': require('@/assets/images/avatars/design-desk.jpg'),
  'highland-cow': require('@/assets/images/avatars/highland-cow.jpg'),
  'laptop-desk': require('@/assets/images/avatars/laptop-desk.jpg'),
  raspberries: require('@/assets/images/avatars/raspberries.jpg'),
  'red-coffee': require('@/assets/images/avatars/red-coffee.jpg'),
  waterfall: require('@/assets/images/avatars/waterfall.jpg'),
};

/** `asset:media/<key>` / `asset:avatar/<key>` → bundled image; `file://`/`https://` → `{ uri }`; else undefined. */
export function resolveImage(uri: string | undefined): ImageRef | undefined {
  if (!uri) return undefined;
  if (uri.startsWith('asset:media/')) return MEDIA[uri.slice('asset:media/'.length)];
  if (uri.startsWith('asset:avatar/')) return AVATARS[uri.slice('asset:avatar/'.length)];
  if (uri.startsWith('file://') || uri.startsWith('https://')) return { uri };
  return undefined;
}

/** For tests/docs: every key the registry knows. */
export const ASSET_KEYS = { media: Object.keys(MEDIA), avatars: Object.keys(AVATARS) };
