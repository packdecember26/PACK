export const BATTLE_SPEEDS=Object.freeze([1,2,5]);
export const battleSpeed=value=>BATTLE_SPEEDS.includes(value)?value:1;
export const nextBattleSpeed=value=>BATTLE_SPEEDS[(BATTLE_SPEEDS.indexOf(battleSpeed(value))+1)%BATTLE_SPEEDS.length];
