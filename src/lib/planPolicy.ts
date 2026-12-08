/*
 * Plan rules the owner decided that the app, the server and the Central share (one number each, no copies).
 * Pure: no React Native imports, so the Worker (server/) and the Central (coach-app/) can import it.
 */

/**
 * Days a finished plan keeps the chat open for writing (owner, DM-02, 8 Dec 2026: «7 días»). The server's chat gate
 * (server/src/lib/chat.ts) and the plan PDF's retention after the plan's last day (server/src/lib/usage.ts) use it, and
 * the app's «Plan terminado» text and the privacy policy say it.
 */
export const CHAT_GRACE_DAYS = 7;
