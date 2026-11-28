import { z } from 'zod';
import type { Role } from './enums';
import type { ImageMimeType } from './media';

/** S-5: the JSON wire format, also used for optimistic concurrency input. */
export const isoDateSchema = z.iso.datetime({ precision: 3 });
export type IsoDate = z.infer<typeof isoDateSchema>;

/** Accepts a database Date or Unix milliseconds; invalid values throw. */
export function isoDate(value: Date | number): IsoDate {
  return isoDateSchema.parse(new Date(value).toISOString());
}

export interface UserSummary {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export interface MediaItem {
  id: string;
  r2Key: string;
  thumbR2Key: string;
  url: string;
  thumbUrl: string;
  originalName: string | null;
  mimeType: ImageMimeType;
  sizeBytes: number;
  width: number;
  height: number;
  altText: string;
  credit: string | null;
  uploadedBy: string | null;
  createdAt: IsoDate;
  updatedAt: IsoDate;
}
