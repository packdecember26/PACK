// Temporary, original emblems. Replace each motif with final Fate art independently.
const ART=Object.freeze({
 Sister:['#969696','M60 22v64M42 46h36M29 99Q60 76 91 99M32 62 38 76 29 91M88 62 82 76 91 91'],
 Crimson:['#878787','M41 96 77 31 90 23 85 37 49 103M35 83l20 12M27 111l11-16M63 48l11 8'],
 Ivory:['#b8b8b8','M60 28 83 43v28q-4 17-23 28-19-11-23-28V43zM60 39v50M45 55h30M23 65l9 9-9 9-9-9zm74 0 9 9-9 9-9-9z'],
 Eclipse:['#9c9c9c','M75 35a32 32 0 1 0 10 57A34 34 0 0 1 75 35ZM83 51l4 10 10 4-10 4-4 10-4-10-10-4 10-4z'],
 Rosary:['#929292','M59 89Q28 71 40 45q10-17 20-2 10-15 20 2 12 26-21 44zM59 89v24M52 103h14M44 46l3 6m28-6-3 6M40 62l5 4m35-4-5 4M47 76l5 3m21-3-5 3'],
 Faith:['#bcbcbc','M60 23 68 54 91 65 68 75 60 105 52 75 29 65 52 54zM40 45l-8-8m48 8 8-8M40 85l-8 8m48-8 8 8'],
 Nocturne:['#949494','M66 41a25 25 0 1 0 15 42A27 27 0 0 1 66 41zM57 82 27 53l7 23-10 2 28 17m11-13 30-29-7 23 10 2-28 17'],
 Silence:['#acacac','M60 24 89 65 60 106 31 65zM43 69l17-18 17 18-17 18zM40 96l-8 16m48-16 8 16'],
 Prayer:['#adadad','M60 37 49 63 44 79l-8 13m24-55 11 26 5 16 8 13M60 43v53M47 103h26M40 113h40M38 39l-8-8m52 8 8-8']
});
const fallback=['#969696','M60 32 86 65 60 98 34 65zM60 47v36M46 65h28'];
export function fateArt(name){
 const [color,motif]=Object.hasOwn(ART,name)?ART[name]:fallback;
 return '<svg class="fate-art" style="--art:'+color+'" viewBox="0 0 120 130" aria-hidden="true" focusable="false"><path class="art-frame" d="M60 7 102 34 105 99 60 123 15 99 18 34zM60 17 92 39 94 94 60 113 26 94 28 39z"/><circle class="art-orbit" cx="60" cy="65" r="41"/><path class="art-frame" d="M9 65h18m66 0h18M60 4v20m0 82v20M18 28l14 9m70-9-14 9M18 104l14-9m70 9-14-9"/><path class="art-emblem" d="'+motif+'"/></svg>';
}

// Version Rare portraits independently so existing browser saves and card slugs stay intact.
const revisedRares=new Set(['dagger','testament','song','deuces','sanctuary','lifethread','moonhook','revelation','exalt']);
const revisedCommonsAndUncommons=new Set(['sister', 'mercenary', 'crimson', 'greyblade', 'eclipse', 'chapel', 'faith', 'rosary', 'ivory', 'silence', 'nocturne', 'staroath', 'prayer', 'lightspider', 'prophetess', 'higher', 'norsword', 'protection']);
export const fatePortraitPath=(slug,full=false)=>(full?'fates-full/':'fates/')+slug+'.webp'+(slug==='higher'?'?art=0.1.166':revisedCommonsAndUncommons.has(slug)?'?art=0.1.165':revisedRares.has(slug)?'?art=0.1.163':'');
