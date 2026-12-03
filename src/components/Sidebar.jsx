import React from 'react';
import SidebarShell from './navigation/SidebarShell';

/**
 * Sidebar
 * Thin compatibility wrapper around the shared configuration-driven SidebarShell.
 */
export default function Sidebar({ onUtilityAction }) {
  return <SidebarShell onUtilityAction={onUtilityAction} />;
}
