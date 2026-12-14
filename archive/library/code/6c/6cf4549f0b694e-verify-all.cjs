'use strict';
const cp=require('node:child_process'),path=require('node:path');
const suites=['verify.cjs','verify-campaign.cjs','verify-balance-npc.cjs','verify-balance-wave.cjs','verify-art.cjs','verify-music.cjs','verify-ending-music.cjs','verify-animation.cjs','verify-profile.cjs','verify-native-save.cjs','verify-preload.cjs','verify-slots.cjs','verify-ui-data.cjs','verify-prescription-signature.cjs','verify-final-night.cjs','verify-final-ui.cjs','verify-clinic-face.cjs','verify-expanded-achievements.cjs','verify-character-editor.cjs','verify-localization.cjs','verify-save-menu.cjs','verify-narrative.cjs'];
suites.push('verify-ui-regressions.cjs','verify-native-audio.cjs');
suites.push('verify-narrative-papers.cjs');
suites.push('verify-checklist.cjs');
for(const f of suites)cp.execFileSync(process.execPath,[path.join(__dirname,f)],{stdio:'inherit'});
console.log('PASS all '+suites.length+' verification files.');
