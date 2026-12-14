// UI only. Keep fractional HP, effects, timing and battle simulation unchanged.
export const wholeStat=value=>Math.floor(value);
export const wholePercent=fraction=>wholeStat(Number((fraction*100).toPrecision(13)))+'%';
