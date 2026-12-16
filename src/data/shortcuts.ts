export type ShortcutCategory = 'Navigation' | 'Quick Jump' | 'Interface' | 'Search & Actions';

export interface ShortcutEntry {
  keys: string[];
  altKeys?: string[];
  description: string;
  category: ShortcutCategory;
}

export const KEYBOARD_SHORTCUTS: ShortcutEntry[] = [
  // Navigation (2)
  {
    keys: ['Alt', '←'],
    description: 'Previous page (Back / Undo)',
    category: 'Navigation',
  },
  {
    keys: ['Alt', '→'],
    description: 'Next page (Forward / Redo)',
    category: 'Navigation',
  },

  // Quick Jump (5)
  {
    keys: ['Alt', '1'],
    description: 'All Courses',
    category: 'Quick Jump',
  },
  {
    keys: ['Alt', '2'],
    description: 'Contributors',
    category: 'Quick Jump',
  },
  {
    keys: ['Alt', '3'],
    description: 'How to Use',
    category: 'Quick Jump',
  },
  {
    keys: ['Alt', '4'],
    description: 'About Creators',
    category: 'Quick Jump',
  },
  {
    keys: ['Alt', '5'],
    description: 'Saved Courses',
    category: 'Quick Jump',
  },

  // Interface (3)
  {
    keys: ['Ctrl', 'B'],
    description: 'Expand or collapse sidebar',
    category: 'Interface',
  },
  {
    keys: ['Alt', 'D'],
    description: 'Toggle Dark / Light theme',
    category: 'Interface',
  },
  {
    keys: ['?'],
    description: 'Toggle Keyboard Shortcuts popup',
    category: 'Interface',
  },

  // Search & Actions (2)
  {
    keys: ['Ctrl', 'K'],
    altKeys: ['/'],
    description: 'Focus active page search bar',
    category: 'Search & Actions',
  },
  {
    keys: ['Esc'],
    description: 'Close modal/dropdown, clear search, or step back',
    category: 'Search & Actions',
  },
];
