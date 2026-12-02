import type { PatternDefinition } from '../../engine/types';
import { basicWhip } from './basic-whip';
import { leftSidePass } from './left-side-pass';
import { sugarPush } from './sugar-push';
import { sugarTuck } from './sugar-tuck';
import { rightSidePass, underarmTurn } from './underarm-turn';

export const CORE: PatternDefinition[] = [sugarPush, leftSidePass, underarmTurn, rightSidePass, sugarTuck, basicWhip];

export const PATTERNS: PatternDefinition[] = [...CORE];

export const byId = (id: string) => PATTERNS.find((p) => p.id === id);
