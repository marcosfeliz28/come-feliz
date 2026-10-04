const blockedAssets: ReadonlySet<string> = new Set([]);
export function hasKnownExecutionIssue(key: string, character: string): boolean { return blockedAssets.has(`${key}:${character}`); }
