import { listBoughtServices } from '../db/planRepo';
import { useApp } from '../store/app';
import { getLinkedAccount } from './accountState';

/**
 * Loads the linked account's bought services (stored on the phone, each signed by the server) into the store, so plans and
 * retos grant the Versión completa / no ads while they last (src/lib/access.ts). Without a linked account there are none.
 * Never throws: a failed read keeps what the store had.
 */
export async function refreshAccessServices(): Promise<void> {
  try {
    const account = await getLinkedAccount();
    const services = account ? await listBoughtServices(account.appUserId) : [];
    useApp.getState().setAccessServices(
      services.map((s) => ({ product: s.product, state: s.state, validUntil: s.validUntil, example: s.example })),
    );
  } catch (error) {
    console.warn('Access services', error);
  }
}
