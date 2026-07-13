export type Nullable<T> = T | null;

export type Optional<T> = T | undefined;

export type AsyncReturn<T> = Promise<T>;

export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

export type Timestamps = {
  created_at: string;
  updated_at: string;
};
