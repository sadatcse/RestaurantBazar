/** SVGs and uploaded files (/media) are served as-is; photos in /public go through the optimizer. */
export const unoptimized = (src: string) => src.endsWith('.svg') || src.startsWith('/media/');
