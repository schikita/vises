import { AxiosError } from 'axios';

export const asItalyVmsAdvancedFlag = (data: unknown): boolean | undefined => {
  if (data !== null && typeof data === 'object' && !Array.isArray(data)) {
    const advanced = (data as { advanced?: unknown }).advanced;
    return typeof advanced === 'boolean' ? advanced : undefined;
  }
  return undefined;
};

export const resolveItalyVmsDriverNetworkErrorMessage = (
  err: unknown,
): string => {
  if (err instanceof AxiosError) {
    if (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT') {
      return 'driver request timed out';
    }
    if (err.code === 'ECONNREFUSED') {
      return 'driver connection refused';
    }
    return err.message || 'driver network error';
  }
  if (err instanceof Error) {
    return err.message;
  }
  return 'driver network error';
};
