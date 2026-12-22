// Types for image-viewer.mjs.
export interface OpenImageOptions {
  /** Shown in the viewer's bar. Defaults to the image's alt text. */
  title?: string;
}
export declare function openImage(img: HTMLImageElement, options?: OpenImageOptions): void;
export declare function zoomable(images: Iterable<HTMLImageElement>): void;
