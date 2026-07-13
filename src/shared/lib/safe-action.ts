import { logger } from "@/infra/logging/logger";
import type { ActionResult } from "@/shared/types";

export async function safeAction<T>(
  fn: () => Promise<T>,
  context: string,
): Promise<ActionResult<T>> {
  try {
    const data = await fn();
    return { success: true, data };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Ocurrió un error inesperado";
    logger.error(`Safe action failed: ${context}`, { error: message });
    return { success: false, error: message };
  }
}
