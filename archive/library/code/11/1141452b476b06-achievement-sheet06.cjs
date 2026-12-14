const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(__dirname,'../outputs/精神配平師-0.6');
// Reuse the production icon painter and the deterministic raster canvas from its test.
const testSource=fs.readFileSync(path.join(root,'verify-art.cjs'),'utf8');
const canvasSource=testSource.slice(testSource.indexOf('function canvas('),testSource.indexOf('function checkBinary('));
const context={window:{},Uint8ClampedArray,Campaign:require(path.join(root,'dist/campaign.js'))};vm.createContext(context);
vm.runInContext(canvasSource,context);for(const file of ['one-bit.js','pixel-art.js','story-content.js']){vm.runInContext(fs.readFileSync(path.join(root,'dist',file),'utf8'),context);if(file==='one-bit.js')context.OneBit=context.window.OneBit}
const entries=context.window.STORY_CONTENT.achievements.map(a=>{const c=context.canvas(48,48);context.window.PixelArt.icon(c,a.icon);return{...a,pixels:Buffer.from(c.pixels).toString('base64')}});
fs.writeFileSync(path.join(__dirname,'achievement-sheet06.json'),JSON.stringify(entries));
