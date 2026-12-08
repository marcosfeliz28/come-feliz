import { NotAvailable } from '../components/NotAvailable';

/** Any route the app does not have (an old or mistyped link): «No disponible» with Back and Inicio (UI audit, A22). */
export default function NotFoundScreen() {
  return <NotAvailable />;
}
