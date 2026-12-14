'use strict';
// Archived0.15 dialogue saves remain readable. New live case threads have dedicated regression suites.
const G=require('./game.cjs');
module.exports={...G,make(seed){const s=G.make(seed);s.threadStory={...(s.threadStory||{}),mode:'archive'};return s}};
