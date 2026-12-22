/** Public files, with an optional prefix for previews that are not served from the root. */
export const asset = (path: string) => `${process.env.NEXT_PUBLIC_ASSET_BASE ?? ''}${path}`;
