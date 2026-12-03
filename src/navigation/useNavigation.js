import { useContext } from 'react';
import { NavigationContext } from './NavigationContext';

export function useNavigation() {
  const ctx = useContext(NavigationContext);
  if (!ctx) {
    throw new Error('useNavigation must be used inside a NavigationProvider.');
  }
  return ctx;
}
