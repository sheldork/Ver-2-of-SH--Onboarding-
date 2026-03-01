export const ONBOARDING_STEPS = {
  IDENTIFICATION: 1,
  RULES: 2,
  VIDEO: 3,
  QUIZ: 4,
  DISCIPLINE: 5
} as const;

export const TOTAL_STEPS = 5;

export type OnboardingStep = typeof ONBOARDING_STEPS[keyof typeof ONBOARDING_STEPS];

export const STEP_TITLES = {
  [ONBOARDING_STEPS.IDENTIFICATION]: 'Workmate Identification',
  [ONBOARDING_STEPS.RULES]: 'Company Rules',
  [ONBOARDING_STEPS.VIDEO]: 'Training Video',
  [ONBOARDING_STEPS.QUIZ]: 'Knowledge Check',
  [ONBOARDING_STEPS.DISCIPLINE]: 'Disciplinary Process'
};
