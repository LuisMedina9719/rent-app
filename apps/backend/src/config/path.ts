import * as path from "path";

export function resolveDataDir() {
  const configured = process.env.DATA_DIR || './data';
  if (path.isAbsolute(configured)) return configured;

  const root = process.env.INIT_CWD || process.cwd();
  return path.resolve(root, configured);
}