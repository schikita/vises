import { existsSync } from 'node:fs';
import { config as loadDotenv } from 'dotenv';
import { resolveBackendEnvLocalPath } from './utils/resolve-backend-env-local-path.util';
import { resolveBackendEnvPath } from './utils/resolve-backend-env-path.util';

/**
 * Load `apps/mail/.env.dev` or `apps/mail/.env.prod` when present for the
 * current NODE_ENV, else `apps/mail/.env`.
 *
 * Then optionally load the sibling `*.local` file with override so host Nest
 * can keep Docker values in `.env.dev` and only override DB host / paths.
 */
export const loadLocalEnv = (): void => {
  const path = resolveBackendEnvPath();
  if (existsSync(path)) {
    loadDotenv({ path, override: false });
  }

  const localPath = resolveBackendEnvLocalPath();
  if (existsSync(localPath)) {
    loadDotenv({ path: localPath, override: true });
  }
};

loadLocalEnv();
