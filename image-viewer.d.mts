// Types for image-viewer.mjs.
export interface OpenImageOptions {
  /** Shown in the viewer's bar. Defaults to the image's alt text. */
  title?: string;
  /** Where on the picture to start, 0 to 1, when it is too big to show whole. */
  fx?: number;
  fy?: number;
}
export declare function openImage(img: HTMLImageElement, options?: OpenImageOptions): void;
export declare function zoomable(images: Iterable<HTMLImageElement>): void;
