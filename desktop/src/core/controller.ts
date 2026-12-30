import type { ControllerLayout } from './models';

export interface ControllerLabels {
  confirm: string;
  back: string;
  guide: string;
}

const LABELS: Record<Exclude<ControllerLayout, 'auto'>, ControllerLabels> = {
  xbox: { confirm: 'A', back: 'B', guide: 'Guide' },
  playstation: { confirm: '✕', back: '◯', guide: 'Guide' },
  nintendo: { confirm: 'A', back: 'B', guide: 'Home' },
};

export function controllerLabels(layout: ControllerLayout): ControllerLabels {
  if (layout === 'auto') return LABELS.xbox;
  return LABELS[layout];
}

export const CONTROLLER_LAYOUT_OPTIONS: Array<{ value: ControllerLayout; labelKey: string }> = [
  { value: 'auto', labelKey: 'option.auto' },
  { value: 'playstation', labelKey: 'option.playstation' },
  { value: 'xbox', labelKey: 'option.xbox' },
  { value: 'nintendo', labelKey: 'option.nintendo' },
];

export const CONTROLLER_BUTTON_OPTIONS: Array<{ value: string; label: string }> = [
  { value: '0', label: 'A / Cross (0)' },
  { value: '1', label: 'B / Circle (1)' },
  { value: '2', label: 'X / Square (2)' },
  { value: '3', label: 'Y / Triangle (3)' },
  { value: '4', label: 'LB / L1 (4)' },
  { value: '5', label: 'RB / R1 (5)' },
  { value: '6', label: 'LT / L2 (6)' },
  { value: '7', label: 'RT / R2 (7)' },
  { value: '8', label: 'View / Share (8)' },
  { value: '9', label: 'Menu / Options (9)' },
  { value: '10', label: 'L3 (10)' },
  { value: '11', label: 'R3 (11)' },
  { value: '12', label: 'D-pad ↑ (12)' },
  { value: '13', label: 'D-pad ↓ (13)' },
  { value: '14', label: 'D-pad ← (14)' },
  { value: '15', label: 'D-pad → (15)' },
  { value: '16', label: 'Guide (16)' },
  { value: '17', label: 'Guide alt. (17)' },
  { value: '18', label: 'Extra (18)' },
  { value: '19', label: 'Extra (19)' },
  { value: '20', label: 'Extra (20)' },
];
