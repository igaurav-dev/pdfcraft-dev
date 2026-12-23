// src/pdf.ts
//
// Page operations: pdfcraft.pdf.merge(...), pdfcraft.pdf.compress(...) and the
// rest, plus pdfcraft.pipeline.run(...). Each is one of the free tools on
// pdfcraft.dev, run by the same code on the server.
import type {
  CompressRequest,
  FillFormRequest,
  FormFieldsRequest,
  FormFieldsResponse,
  FromImagesRequest,
  MarkdownResponse,
  MergeRequest,
  MetadataFields,
  MetadataRequest,
  MetadataResponse,
  PageNumbersRequest,
  PagesRequest,
  PdfFilesResponse,
  PickPagesRequest,
  PipelineRequest,
  ReadTextRequest,
  RotateRequest,
  SplitRequest,
  StampImageRequest,
  TextResponse,
  ToImagesRequest,
  WatermarkRequest,
} from './contract/index.js';

/** Bytes (a Buffer is fine), base64, or an https URL the API fetches. */
export type FileLike = Uint8Array | ArrayBuffer | string;

/**
 * A contract request as the SDK takes it: files may be bytes, and `output` is
 * chosen by the method, so it is not yours to pass. Distributes over unions so
 * split's two modes stay two modes.
 */
export type PdfInput<T> = T extends unknown
  ? {
      [K in keyof Omit<T, 'output'>]: K extends 'file' | 'image'
        ? FileLike
        : K extends 'files' | 'images'
          ? FileLike[]
          : Omit<T, 'output'>[K];
    }
  : never;

export interface PdfFile {
  readonly name: string;
  readonly contentType: string;
  readonly bytes: Uint8Array;
}

/** Sends one JSON body to a path and returns the raw response. Supplied by Renderer. */
export type Poster = (path: string, body: unknown, idempotencyKey?: string) => Promise<Response>;

export class PdfOperations {
  constructor(private readonly post: Poster) {}

  /** Joins PDFs in the order given. Returns the merged PDF. */
  merge(input: PdfInput<MergeRequest>, idempotencyKey?: string): Promise<Uint8Array> {
    return this.file('/v1/pdf/merge', input, idempotencyKey);
  }

  /** One PDF per range, or a new file every N pages. */
  split(input: PdfInput<SplitRequest>, idempotencyKey?: string): Promise<PdfFile[]> {
    return this.files('/v1/pdf/split', input, idempotencyKey);
  }

  /** Rebuilds a PDF page by page: reorder, drop, duplicate and turn pages. */
  pages(input: PdfInput<PagesRequest>, idempotencyKey?: string): Promise<Uint8Array> {
    return this.file('/v1/pdf/pages', input, idempotencyKey);
  }

  rotate(input: PdfInput<RotateRequest>, idempotencyKey?: string): Promise<Uint8Array> {
    return this.file('/v1/pdf/rotate', input, idempotencyKey);
  }

  deletePages(input: PdfInput<PickPagesRequest>, idempotencyKey?: string): Promise<Uint8Array> {
    return this.file('/v1/pdf/delete-pages', input, idempotencyKey);
  }

  extractPages(input: PdfInput<PickPagesRequest>, idempotencyKey?: string): Promise<Uint8Array> {
    return this.file('/v1/pdf/extract-pages', input, idempotencyKey);
  }

  /** Recompresses pictures; text stays sharp. Returns the original if nothing got smaller. */
  compress(input: PdfInput<CompressRequest>, idempotencyKey?: string): Promise<Uint8Array> {
    return this.file('/v1/pdf/compress', input, idempotencyKey);
  }

  /** Puts a picture, such as a signature, on a page. */
  stampImage(input: PdfInput<StampImageRequest>, idempotencyKey?: string): Promise<Uint8Array> {
    return this.file('/v1/pdf/stamp-image', input, idempotencyKey);
  }

  fillForm(input: PdfInput<FillFormRequest>, idempotencyKey?: string): Promise<Uint8Array> {
    return this.file('/v1/pdf/fill-form', input, idempotencyKey);
  }

  async formFields(input: PdfInput<FormFieldsRequest>): Promise<FormFieldsResponse> {
    return (await this.json('/v1/pdf/form-fields', input)) as FormFieldsResponse;
  }

  pageNumbers(input: PdfInput<PageNumbersRequest>, idempotencyKey?: string): Promise<Uint8Array> {
    return this.file('/v1/pdf/page-numbers', input, idempotencyKey);
  }

  watermark(input: PdfInput<WatermarkRequest>, idempotencyKey?: string): Promise<Uint8Array> {
    return this.file('/v1/pdf/watermark', input, idempotencyKey);
  }

  /** One page per picture. PNG and JPEG go in untouched; WebP, GIF, TIFF and AVIF are converted. */
  fromImages(input: PdfInput<FromImagesRequest>, idempotencyKey?: string): Promise<Uint8Array> {
    return this.file('/v1/pdf/from-images', input, idempotencyKey);
  }

  /** One JPG or PNG per page. */
  toImages(input: PdfInput<ToImagesRequest>, idempotencyKey?: string): Promise<PdfFile[]> {
    return this.files('/v1/pdf/to-images', input, idempotencyKey);
  }

  async toMarkdown(input: PdfInput<ReadTextRequest>): Promise<MarkdownResponse> {
    return (await this.json('/v1/pdf/to-markdown', input)) as MarkdownResponse;
  }

  async toText(input: PdfInput<ReadTextRequest>): Promise<TextResponse> {
    return (await this.json('/v1/pdf/to-text', input)) as TextResponse;
  }

  /**
   * With only `file`, reads the document information (title, author, page
   * count, dates). With `set` or `clear`, rewrites it and returns the new PDF;
   * `clear` also drops the XMP copy most tools leave behind.
   */
  metadata(input: { file: FileLike }): Promise<MetadataResponse>;
  metadata(
    input: PdfInput<MetadataRequest> & ({ set: MetadataFields } | { clear: true }),
    idempotencyKey?: string,
  ): Promise<Uint8Array>;
  async metadata(
    input: PdfInput<MetadataRequest>,
    idempotencyKey?: string,
  ): Promise<MetadataResponse | Uint8Array> {
    if (!input.set && !input.clear) return (await this.json('/v1/pdf/metadata', input)) as MetadataResponse;
    return this.file('/v1/pdf/metadata', input, idempotencyKey);
  }

  /** @internal */
  async file(path: string, input: object, idempotencyKey?: string): Promise<Uint8Array> {
    const response = await this.post(path, encodeFiles({ ...input, output: 'binary' }), idempotencyKey);
    return new Uint8Array(await response.arrayBuffer());
  }

  /** @internal */
  async files(path: string, input: object, idempotencyKey?: string): Promise<PdfFile[]> {
    const response = await this.post(path, encodeFiles({ ...input, output: 'base64' }), idempotencyKey);
    const body = (await response.json()) as PdfFilesResponse;
    return body.files.map((file) => ({ name: file.name, contentType: file.content_type, bytes: fromBase64(file.data) }));
  }

  private async json(path: string, input: object): Promise<unknown> {
    const response = await this.post(path, encodeFiles(input));
    return response.json();
  }
}

export class Pipeline {
  constructor(private readonly ops: PdfOperations) {}

  /**
   * A recipe: up to ten steps in one call. Returns one file, or several when
   * the last step is a split.
   */
  run(input: PdfInput<PipelineRequest>, idempotencyKey?: string): Promise<PdfFile[]> {
    return this.ops.files('/v1/pipeline', input, idempotencyKey);
  }
}

function encodeFiles(input: object): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    if (key === 'file' || key === 'image') out[key] = encodeOne(value as FileLike);
    else if (key === 'files' || key === 'images') out[key] = (value as FileLike[]).map(encodeOne);
    else out[key] = value;
  }
  return out;
}

function encodeOne(value: FileLike): string {
  if (typeof value === 'string') return value;
  return toBase64(value instanceof Uint8Array ? value : new Uint8Array(value));
}

/** Chunked in the browser for the reason given on Renderer's copy. */
function toBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== 'undefined') return Buffer.from(bytes).toString('base64');
  let binary = '';
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  return btoa(binary);
}

function fromBase64(data: string): Uint8Array {
  if (typeof Buffer !== 'undefined') return new Uint8Array(Buffer.from(data, 'base64'));
  const raw = atob(data);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) out[i] = raw.charCodeAt(i);
  return out;
}
