import { Redirect } from 'expo-router';

import { suggestedMeal } from '../../lib/meals';

/**
 * Placeholder for the "+" tab: its button opens «Registrar comida» directly (src/components/LogTabButton.tsx).
 * Reached only by a link to /log, which goes to the same place.
 */
export default function LogTab() {
  return <Redirect href={{ pathname: '/add', params: { meal: suggestedMeal() } }} />;
}
