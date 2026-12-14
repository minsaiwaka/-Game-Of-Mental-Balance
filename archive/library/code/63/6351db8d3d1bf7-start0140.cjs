const fs=require('fs'),path=require('path');
const task=path.resolve(__dirname,'..'),before=path.join(task,'outputs/精神配平師-0.13.0'),after=path.join(task,'outputs/精神配平師-0.14.0');
if(fs.existsSync(after))throw Error('New version folder already exists');
fs.cpSync(before,after,{recursive:true,filter:file=>!['work','release-assets','node_modules','.git'].includes(path.relative(before,file).split(path.sep)[0])});
function update(folder){for(const entry of fs.readdirSync(folder,{withFileTypes:true})){const file=path.join(folder,entry.name);if(entry.isDirectory())update(file);else if(/\.(cjs|js|cs|json|md|html)$/.test(entry.name)){const text=fs.readFileSync(file,'utf8');if(text.includes('0.13.0'))fs.writeFileSync(file,text.replaceAll('0.13.0','0.14.0'));}}}
update(after);fs.mkdirSync(path.join(after,'work'),{recursive:true});
console.log('Created 0.14.0 from accepted 44-edit source; previous release and review files retained.');
