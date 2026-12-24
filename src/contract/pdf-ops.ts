// src/contract/pdf-ops.ts — generated; see index.ts
//
// Page operations: POST /v1/pdf/* and POST /v1/pipeline. Each is one of the free
// tools on the site, run by the same code. Self-contained — no imports — so it
// copies into the SDK repo unchanged.

/** binary: the file itself, or a zip when there are several. url: a signed link. base64: JSON. */
export const PDF_OUTPUT_MODES = ['binary', 'url', 'base64'] as const;
export type PdfOutputMode = (typeof PDF_OUTPUT_MODES)[number];

export const COMPRESS_LEVELS = ['light', 'balanced', 'strong'] as const;
export type CompressLevel = (typeof COMPRESS_LEVELS)[number];

export const PAGE_POSITIONS = [
  'top-left',
  'top-center',
  'top-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
] as const;
export type PagePosition = (typeof PAGE_POSITIONS)[number];

export const IMAGE_PAGE_SIZES = ['fit', 'a4', 'letter'] as const;
export type ImagePageSize = (typeof IMAGE_PAGE_SIZES)[number];

export const PIPELINE_STEPS = [
  'merge',
  'images_to_pdf',
  'compress',
  'page_numbers',
  'watermark',
  'rotate',
  'metadata',
  'split',
] as const;
export type PipelineStepName = (typeof PIPELINE_STEPS)[number];

/** Steps one pipeline call may run. */
export const MAX_PIPELINE_STEPS = 10;

/**
 * A file: base64 bytes, or an https URL the API fetches. Pages are counted
 * from 1 and a range looks like "1-3, 5" everywhere below.
 */
export type FileInput = string;

export type QuarterTurn = 90 | 180 | 270;

/** Fields every request that returns a file accepts. */
export interface PdfOutputFields {
  output?: PdfOutputMode;
  /** Download name, without extension. */
  filename?: string;
}

export interface MergeOptions {
  /** One bookmark per input file. */
  bookmarks?: boolean;
}

export type SplitOptions =
  | { mode: 'ranges'; ranges: string }
  | { mode: 'every'; size?: number };

export interface PageNumberOptions {
  position?: PagePosition;
  /** {n} is the page number and {total} the page count. Default "{n}". */
  format?: string;
  start?: number;
  skip_first?: boolean;
  size?: number;
  margin?: number;
}

export interface WatermarkOptions {
  text: string;
  size?: number;
  /** 0.02 to 1. */
  opacity?: number;
  angle?: number;
  /** Hex, like "#c8372d". */
  color?: string;
  tile?: boolean;
  pages?: string;
}

export interface ImagesToPdfOptions {
  page_size?: ImagePageSize;
  orientation?: 'auto' | 'portrait' | 'landscape';
  margin?: number;
}

export interface MetadataFields {
  title?: string;
  author?: string;
  subject?: string;
  keywords?: string;
  creator?: string;
  producer?: string;
}

export interface MetadataOptions {
  /** Fields to set. An empty string clears one. */
  set?: MetadataFields;
  /** Remove every field and the XMP stream first. */
  clear?: boolean;
}

export interface MergeRequest extends PdfOutputFields, MergeOptions {
  files: FileInput[];
}

export type SplitRequest = PdfOutputFields & SplitOptions & { file: FileInput };

export interface PagesRequest extends PdfOutputFields {
  file: FileInput;
  /** The new document, page by page. A page may be left out or listed twice. */
  order: { page: number; rotate?: 0 | QuarterTurn }[];
}

export interface RotateRequest extends PdfOutputFields {
  file: FileInput;
  degrees: QuarterTurn;
  /** Default every page. */
  pages?: string;
}

export interface PickPagesRequest extends PdfOutputFields {
  file: FileInput;
  pages: string;
}

export interface CompressRequest extends PdfOutputFields {
  file: FileInput;
  level?: CompressLevel;
}

export interface StampImageRequest extends PdfOutputFields {
  file: FileInput;
  /** PNG or JPEG; WebP, GIF, TIFF and AVIF are converted first. */
  image: FileInput;
  /** Default the last page. */
  page?: number;
  /** Left edge, 0 to 1 of the page width. */
  x: number;
  /** Bottom edge, 0 to 1 of the page height. */
  y: number;
  /** 0 to 1 of the page width; the height keeps the picture's shape. */
  width: number;
  caption?: string;
}

export interface FillFormRequest extends PdfOutputFields {
  file: FileInput;
  values: Record<string, string | boolean>;
  /** Bake the answers into the page so they can no longer be edited. */
  flatten?: boolean;
}

export interface FormFieldsRequest {
  file: FileInput;
}

export type PageNumbersRequest = PdfOutputFields & PageNumberOptions & { file: FileInput };

export type WatermarkRequest = PdfOutputFields & WatermarkOptions & { file: FileInput };

export type FromImagesRequest = PdfOutputFields & ImagesToPdfOptions & { images: FileInput[] };

export interface ToImagesRequest extends PdfOutputFields {
  file: FileInput;
  format?: 'jpg' | 'png';
  /** 36 to 300. Default 150. */
  dpi?: number;
  pages?: string;
}

export interface ReadTextRequest {
  file: FileInput;
  pages?: string;
}

export type MetadataRequest = PdfOutputFields & MetadataOptions & { file: FileInput };

export type PipelineStep =
  | { merge: MergeOptions }
  | { images_to_pdf: ImagesToPdfOptions }
  | { compress: { level?: CompressLevel } }
  | { page_numbers: PageNumberOptions }
  | { watermark: WatermarkOptions }
  | { rotate: { degrees: QuarterTurn; pages?: string } }
  | { metadata: MetadataOptions }
  | { split: SplitOptions };

export interface PipelineRequest extends PdfOutputFields {
  files: FileInput[];
  steps: PipelineStep[];
}

export interface PdfUsage {
  pages: number;
}

/** output: "base64". Compress adds bytes_before, bytes_after and images_recompressed. */
export interface PdfFilesResponse {
  id: string;
  files: { name: string; content_type: string; data: string }[];
  bytes_before?: number;
  bytes_after?: number;
  images_recompressed?: number;
  usage: PdfUsage;
  duration_ms: number;
}

/** output: "url". */
export interface PdfUrlResponse {
  id: string;
  url: string;
  expires_at: string;
  filename: string;
  files?: string[];
  usage: PdfUsage;
  duration_ms: number;
}

export interface FormField {
  name: string;
  kind: 'text' | 'checkbox' | 'dropdown' | 'radio' | 'list' | 'other';
  /** Text, "true"/"false" for a checkbox, the chosen option otherwise. */
  value: string;
  options?: string[];
  multiline?: boolean;
  readOnly: boolean;
}

export interface FormFieldsResponse {
  id: string;
  fields: FormField[];
  usage: PdfUsage;
  duration_ms: number;
}

export interface MarkdownResponse {
  id: string;
  markdown: string;
  page_count: number;
  pages_without_text?: number[];
  usage: PdfUsage;
  duration_ms: number;
}

export interface TextResponse {
  id: string;
  text: string;
  page_count: number;
  pages_without_text?: number[];
  usage: PdfUsage;
  duration_ms: number;
}

export interface MetadataResponse {
  id: string;
  metadata: MetadataFields & { pages?: number; created?: string; modified?: string };
  usage: PdfUsage;
  duration_ms: number;
}
