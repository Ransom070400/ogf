export const APP_NAME = '0G Forms';
export const APP_TAGLINE = 'Decentralized forms, owned by you.';

export const FIELD_TYPES = {
  SHORT_TEXT:    { id: 'short_text',    label: 'Short Text',      icon: 'type' },
  LONG_TEXT:     { id: 'long_text',     label: 'Long Text',       icon: 'align-left' },
  EMAIL:         { id: 'email',         label: 'Email',           icon: 'at-sign' },
  NUMBER:        { id: 'number',        label: 'Number',          icon: 'hash' },
  MULTIPLE:      { id: 'multiple',      label: 'Multiple Choice', icon: 'circle-dot' },
  CHECKBOX:      { id: 'checkbox',      label: 'Checkboxes',      icon: 'check-square' },
  DROPDOWN:      { id: 'dropdown',      label: 'Dropdown',        icon: 'chevron-down' },
  RATING:        { id: 'rating',        label: 'Rating',          icon: 'star' },
  DATE:          { id: 'date',          label: 'Date',            icon: 'calendar' },
  WALLET:        { id: 'wallet',        label: 'Wallet Address',  icon: 'wallet' },
};

export const DEFAULT_FIELD = {
  type: 'short_text',
  label: '',
  placeholder: '',
  required: false,
  options: [],
};

export const SAMPLE_FORMS = [
  {
    id: 'demo-event',
    title: 'Web3 Hackathon Registration',
    description: 'Register for the 0G Network Builder Hackathon',
    fields: [
      { id: 'f1', type: 'short_text', label: 'Team Name', required: true },
      { id: 'f2', type: 'email', label: 'Contact Email', required: true },
      { id: 'f3', type: 'wallet', label: 'Team Lead Wallet', required: true },
      { id: 'f4', type: 'number', label: 'Team Size', required: true },
      { id: 'f5', type: 'dropdown', label: 'Track', options: ['DeFi', 'Infrastructure', 'AI x Crypto', 'Gaming', 'Other'], required: true },
      { id: 'f6', type: 'long_text', label: 'Project Description', required: false },
    ],
    responses: 42,
    createdAt: Date.now() - 86400000 * 3,
  },
  {
    id: 'demo-feedback',
    title: 'Product Feedback Survey',
    description: 'Help us improve 0G Forms',
    fields: [
      { id: 'f1', type: 'rating', label: 'Overall Experience', required: true },
      { id: 'f2', type: 'multiple', label: 'How did you find us?', options: ['Twitter', 'Discord', 'Friend', 'Search', 'Other'], required: true },
      { id: 'f3', type: 'long_text', label: 'What do you love about it?', required: false },
      { id: 'f4', type: 'long_text', label: 'What could be better?', required: false },
    ],
    responses: 128,
    createdAt: Date.now() - 86400000 * 7,
  },
];
