export type VisualizerId = 'constants' | 'optimizer' | 'sparse';

export interface ChallengeSpec {
  id: string;
  kind: 'mcq' | 'code';
  eyebrow: string;
  prompt: string;
  codeSnippet?: string;
  options?: string[];
  correctOptionIndex?: number;
  starterCode?: string;
  verifyCode?: string;
  hints: [string, string, string];
  explanation: string;
  xpReward: number;
}

export type LessonBlock =
  | {
      id: string;
      type: 'concept';
      title: string;
      body: string[];
      bullets?: string[];
    }
  | {
      id: string;
      type: 'refresher';
      label: string;
      title: string;
      body: string;
      code?: string;
    }
  | {
      id: string;
      type: 'formula';
      label: string;
      expression: string;
      explanation: string;
    }
  | {
      id: string;
      type: 'code';
      title: string;
      code: string;
      caption?: string;
    }
  | {
      id: string;
      type: 'visualizer';
      visualizerId: VisualizerId;
      title: string;
    }
  | {
      id: string;
      type: 'challenge';
      challenge: ChallengeSpec;
    };

export interface LessonChapter {
  id: string;
  trackId: string;
  order: number;
  slug: string;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  visualizerId?: VisualizerId;
  starterLabCode: string;
  blocks: LessonBlock[];
}
