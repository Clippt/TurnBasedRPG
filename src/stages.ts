export interface Stage {
  id: number;
  name: string;
  boss: boolean;
  /** Texture key; the image is public/assets/<card>.webp */
  card: string;
}

export const STAGES: readonly Stage[] = [
  { id: 1, name: 'Fire Forest', boss: false, card: 'stage-1' },
  { id: 2, name: 'Wind Valley', boss: false, card: 'stage-2' },
  { id: 3, name: 'Earth Palace', boss: true, card: 'stage-3' },
];

export function stageLabel(stage: Stage): string {
  const lines = [`Stage ${stage.id}:`, stage.name];
  if (stage.boss) lines.push('(BOSS)');
  return lines.join('\n');
}
