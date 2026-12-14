const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'../outputs/night-window');
let app=fs.readFileSync(path.join(root,'dist/app.js'),'utf8');
app=app.replace(' function showNextAchievement(){',' function raiseAchievement(){const box=$(\'#achievement-toast\');if(!box.classList.contains(\'visible\')||!box.showPopover)return;if(box.matches(\':popover-open\'))box.hidePopover();box.showPopover()}\n function showNextAchievement(){');
app=app.replace("box.classList.add('visible');setTimeout", "box.classList.add('visible');requestAnimationFrame(raiseAchievement);setTimeout").replace("box.classList.remove('visible');setTimeout", "box.classList.remove('visible');if(box.hidePopover)box.hidePopover();setTimeout");
app=app.replace("if(!modal.open)modal.showModal();$('#dialog-timer')", "if(!modal.open)modal.showModal();raiseAchievement();$('#dialog-timer')");
fs.writeFileSync(path.join(root,'dist/app.js'),app);
const html=path.join(root,'dist/index.html');fs.writeFileSync(html,fs.readFileSync(html,'utf8').replace('id="achievement-toast" class="achievement-toast"','id="achievement-toast" class="achievement-toast" popover="manual"'));
const css=path.join(root,'dist/monochrome.css');fs.appendFileSync(css,'\n#achievement-toast{inset:auto 28px 26px auto;margin:0}#achievement-toast:popover-open{display:flex}\n');
console.log('Achievement notifications now appear above native dialogs.');
