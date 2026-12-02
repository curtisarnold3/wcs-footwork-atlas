import type { PatternDefinition } from '../../engine/types';
import { basicWhip } from './basic-whip';
import { FOUNDATIONS } from './foundations';
import { leftSidePass } from './left-side-pass';
import { LEVEL3 } from './level3';
import { sugarPush } from './sugar-push';
import { sugarTuck } from './sugar-tuck';
import { rightSidePass, underarmTurn } from './underarm-turn';

export const CORE: PatternDefinition[] = [sugarPush, leftSidePass, underarmTurn, rightSidePass, sugarTuck, basicWhip];

export { FOUNDATIONS, LEVEL3 };

export const PATTERNS: PatternDefinition[] = [...FOUNDATIONS, ...CORE, ...LEVEL3];

export const byId = (id: string) => PATTERNS.find((p) => p.id === id);
