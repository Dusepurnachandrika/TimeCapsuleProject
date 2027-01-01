export type AppView = 'home' | 'capsules' | 'create';

export const CAPSULE_CATEGORIES = [
  'Personal Growth',
  'Career',
  'Dreams',
  'Relationships',
  'Memories',
  'Other',
] as const;

export type CapsuleCategory = (typeof CAPSULE_CATEGORIES)[number];

export type CapsuleStatus = 'locked' | 'unlocked';

export type CapsuleFilter = 'all' | 'locked' | 'unlocked';

export interface CapsuleRecord {
  id: string;
  title: string;
  message: string | null;
  category: CapsuleCategory;
  createdAt: string; // ISO-8601 timestamp
  unlockAt: string; // ISO-8601 timestamp
  status: CapsuleStatus;
}

export interface CapsuleDraft {
  title: string;
  message: string;
  unlockAt: string; // datetime-local value (YYYY-MM-DDTHH:mm)
  category: CapsuleCategory;
}

export interface CapsuleValidationErrors {
  title?: string;
  message?: string;
  unlockAt?: string;
}

export interface CategoryMeta {
  name: CapsuleCategory;
  description: string;
  examplePrompt: string;
}

export const CATEGORY_DETAILS: CategoryMeta[] = [
  {
    name: 'Personal Growth',
    description: 'Capture the habits, lessons, and quiet shifts shaping who you are becoming.',
    examplePrompt: 'What fear do you hope feels smaller a year from now?',
  },
  {
    name: 'Career',
    description: 'Mark milestones, ambitions, and the work you want to feel proud of.',
    examplePrompt: 'Which project or leap felt most important right now?',
  },
  {
    name: 'Dreams',
    description: 'Preserve bold hopes and destinations before everyday noise obscures them.',
    examplePrompt: 'Where do you imagine waking up when this opens?',
  },
  {
    name: 'Relationships',
    description: 'Remember the voices, friendships, and moments you never want to take for granted.',
    examplePrompt: 'Who stood beside you this season, and why?',
  },
  {
    name: 'Memories',
    description: 'Seal the texture of an ordinary day so your future self can step back inside it.',
    examplePrompt: 'What small detail from today deserves to be kept?',
  },
  {
    name: 'Other',
    description: 'Leave predictions, reading lists, advice, or anything else that belongs to time.',
    examplePrompt: 'What reminder would you hand across the years?',
  },
];

export const VAULT_ASSETS = {
  heroCapsule: '/src/assets/images/hero_time_capsule_1798786050448.jpg',
  sealedEnvelope: '/src/assets/images/sealed_envelope_vault_1798786050598.jpg',
  emptyVault: '/src/assets/images/empty_vault_keepsake_1798786050827.jpg',
} as const;
