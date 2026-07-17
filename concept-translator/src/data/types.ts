export type Equivalence = 'direct' | 'partial' | 'none';

export interface ConceptSide {
  /** Short name of the idiom on this side, e.g. "useState" */
  label: string;
  code: string;
  explanation: string;
  /** Repo-relative paths where this concept is used in the real apps. */
  files: string[];
}

export interface ConceptRow {
  id: string;
  title: string;
  category:
    | 'Components & Templates'
    | 'State & Reactivity'
    | 'Reusable Logic'
    | 'Data & Effects'
    | 'Errors'
    | 'Ecosystem';
  equivalence: Equivalence;
  /** Only for equivalence === 'none': why Angular has no counterpart. */
  noEquivalentReason?: string;
  react: ConceptSide;
  angular: ConceptSide;
  /** WHY each framework made its design choice — the pedagogy, not the syntax. */
  why: string;
}

export interface DeepDive {
  id: string;
  title: string;
  reactFile: string;
  angularFile: string;
  reactLines: number;
  angularLines: number;
  reactCode: string;
  angularCode: string;
  philosophy: string;
}

export interface FalseFriend {
  id: string;
  pair: string;
  looksLike: string;
  actually: string;
  gotcha: string;
}

export interface SelfCheckQuestion {
  id: string;
  question: string;
  answer: string;
}

/** Base URL for "view the real file" links. */
export const REPO_BLOB_BASE = 'https://github.com/CristianSifuentes/RvsA/blob/main/';
