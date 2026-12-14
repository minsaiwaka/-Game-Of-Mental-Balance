using System;
using System.IO;
using System.Drawing;
using System.Diagnostics;
using System.Collections.Generic;
using System.Collections;
using System.Web.Script.Serialization;
using System.Threading.Tasks;
using System.Runtime.InteropServices;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly:System.Reflection.AssemblyTitle("精神配平師")]
[assembly:System.Reflection.AssemblyProduct("精神配平師")]
[assembly:System.Reflection.AssemblyVersion("0.4.0.0")]
[assembly:System.Reflection.AssemblyFileVersion("0.4.0.0")]

static class Program {
 [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
 [STAThread] static void Main(string[] args) {
  SetProcessDPIAware(); Application.EnableVisualStyles(); Application.SetCompatibleTextRenderingDefault(false);
  Application.Run(new GameWindow(Array.IndexOf(args,"--verify")>=0));
 }
}

sealed class GameWindow:Form {
 const string Origin="https://game.mental-balance.local/";
 readonly bool verify;
 readonly string directory;
 readonly JavaScriptSerializer json=new JavaScriptSerializer {MaxJsonLength=3*1024*1024,RecursionLimit=120};
 readonly WebView2 view=new WebView2();
 readonly Timer saveTimer=new Timer {Interval=200},verificationTimer=new Timer {Interval=30000};
 string pending; int lastChapter=-1; bool closing,full,verified;
 Rectangle previousBounds; FormWindowState previousState;
 readonly List<string> errors=new List<string>();
 public GameWindow(bool check) {
  verify=check;
  directory=verify&&!String.IsNullOrEmpty(Environment.GetEnvironmentVariable("MENTAL_BALANCE_QA_DATA"))?Environment.GetEnvironmentVariable("MENTAL_BALANCE_QA_DATA"):Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"精神配平師");
  Directory.CreateDirectory(directory);Text="精神配平師";BackColor=Color.Black;StartPosition=FormStartPosition.CenterScreen;
  var area=Screen.PrimaryScreen.WorkingArea;double scale=Math.Min(1,Math.Min((area.Width-48)/1920.0,(area.Height-72)/1080.0));
  ClientSize=new Size((int)(1920*scale),(int)(1080*scale));MinimumSize=new Size(960,540);KeyPreview=true;
  string icon=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"icon.ico");if(File.Exists(icon))Icon=new Icon(icon);
  view.Dock=DockStyle.Fill;view.DefaultBackgroundColor=Color.Black;Controls.Add(view);
  saveTimer.Tick+=(sender,e)=>Flush();verificationTimer.Tick+=(sender,e)=>Fail("遊戲畫面啟動逾時。");
  Shown+=async (sender,e)=>{if(verify)Hide();await Initialize();};
  Deactivate+=async (sender,e)=>{if(!closing&&view.CoreWebView2!=null)await Dispatch("desktop-blur");};
  FormClosing+=CloseRequested;
 }
 async Task Initialize() {
  try {
   if(verify)verificationTimer.Start();
   var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(directory,"WebView"));
   await view.EnsureCoreWebView2Async(env);
   var core=view.CoreWebView2;
   core.Settings.AreDevToolsEnabled=false;core.Settings.AreDefaultContextMenusEnabled=false;core.Settings.IsStatusBarEnabled=false;core.Settings.IsZoomControlEnabled=false;
   core.PermissionRequested+=(sender,e)=>e.State=CoreWebView2PermissionState.Deny;
   core.NewWindowRequested+=(sender,e)=>{e.Handled=true;if(e.IsUserInitiated)OpenSource(e.Uri);};
   core.NavigationStarting+=(sender,e)=>{if(!e.Uri.StartsWith(Origin,StringComparison.Ordinal)){e.Cancel=true;if(e.IsUserInitiated)OpenSource(e.Uri);}};
   core.ProcessFailed+=(sender,e)=>{if(e.ProcessFailedKind==CoreWebView2ProcessFailedKind.BrowserProcessExited||e.ProcessFailedKind==CoreWebView2ProcessFailedKind.RenderProcessExited)Fail("遊戲畫面中斷："+e.ProcessFailedKind+" / "+e.Reason+" / "+e.ExitCode);};
   core.WebMessageReceived+=Message;
   core.SetVirtualHostNameToFolderMapping("game.mental-balance.local",Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"dist"),CoreWebView2HostResourceAccessKind.DenyCors);
   string saved=ReadSave();
   await core.AddScriptToExecuteOnDocumentCreatedAsync(BridgeScript(saved));
   core.Navigate(Origin+"index.html");
  }catch(Exception e){Fail("桌面元件啟動失敗："+e.Message);}
 }
 string BridgeScript(string saved) {
  return @"(()=>{const initial="+json.Serialize(saved)+@",callbacks=new Map();let next=0;
   const send=(type,data)=>chrome.webview.postMessage({type,data});
   const ask=type=>new Promise(resolve=>{const id=++next;callbacks.set(id,resolve);send(type,{id})});
   chrome.webview.addEventListener('message',e=>{const m=e.data;if(m.event)window.dispatchEvent(new Event(m.event));if(m.id&&callbacks.has(m.id)){callbacks.get(m.id)(m.result);callbacks.delete(m.id)}});
   window.DesktopBridge=Object.freeze({readSave:()=>initial,saveState:text=>send('save',text),quit:()=>send('quit'),toggleFullscreen:()=>ask('fullscreen'),isFullscreen:()=>ask('is-fullscreen'),openSaveFolder:()=>ask('save-folder'),ready:status=>send('ready',status)});
   window.addEventListener('error',e=>send('error',String(e.message)));window.addEventListener('unhandledrejection',e=>send('error',String(e.reason)));
  })();";
 }
 async void Message(object sender,CoreWebView2WebMessageReceivedEventArgs e) {
  if(e.Source!=Origin+"index.html")return;
  try {
   var message=json.Deserialize<Dictionary<string,object>>(e.WebMessageAsJson);string type=Convert.ToString(message["type"]);object value;message.TryGetValue("data",out value);
   if(type=="save"){string text=value as string;if(Valid(text)){pending=text;saveTimer.Start();}return;}
   if(type=="error"){errors.Add(Convert.ToString(value));return;}
   if(type=="quit"){Close();return;}
   if(type=="ready"){if(verify){await Task.Delay(700);Complete(value);}return;}
   var data=value as Dictionary<string,object>;if(data==null||!data.ContainsKey("id"))return;object result=null;
   if(type=="fullscreen"){ToggleFullscreen();result=full;}else if(type=="is-fullscreen")result=full;else if(type=="save-folder"){Process.Start(new ProcessStartInfo(directory){UseShellExecute=true});result=true;}
   view.CoreWebView2.PostWebMessageAsJson(json.Serialize(new {id=data["id"],result=result}));
  }catch(Exception error){errors.Add("desktop: "+error.Message);}
 }
 void ToggleFullscreen() {
  if(!full){previousBounds=Bounds;previousState=WindowState;WindowState=FormWindowState.Normal;FormBorderStyle=FormBorderStyle.None;Bounds=Screen.FromControl(this).Bounds;full=true;}
  else{FormBorderStyle=FormBorderStyle.Sizable;Bounds=previousBounds;WindowState=previousState;full=false;}
 }
 void OpenSource(string url) {Uri uri;if(Uri.TryCreate(url,UriKind.Absolute,out uri)&&uri.Scheme=="https")Process.Start(new ProcessStartInfo(url){UseShellExecute=true});}
 Task Dispatch(string name) {view.CoreWebView2.PostWebMessageAsJson(json.Serialize(new { @event=name }));return Task.FromResult(0);}
 bool Valid(string text) {
  if(String.IsNullOrEmpty(text)||System.Text.Encoding.UTF8.GetByteCount(text)>3*1024*1024)return false;
  try {
   var data=json.Deserialize<Dictionary<string,object>>(text);if(Convert.ToString(data["format"])!="mental-balance-save-v1")return false;
   var c=(Dictionary<string,object>)data["campaign"];var profile=(Dictionary<string,object>)data["profile"];var stats=(Dictionary<string,object>)c["stats"];
   int chapter=Convert.ToInt32(c["chapter"]),cursor=Convert.ToInt32(c["cursor"]);if(Convert.ToInt32(c["version"])!=2||chapter<0||chapter>28||cursor<0||cursor>6||((IList)c["patients"]).Count!=168)return false;
   foreach(string key in new[]{"h","p","m"}){double n=Convert.ToDouble(stats[key]);if(Double.IsNaN(n)||n<0||n>100)return false;}
   return c["records"] is IList&&c["chapters"] is IList&&c["batches"] is IList&&profile["history"] is IList&&profile["unlocked"] is Dictionary<string,object>;
  }catch{return false;}
 }
 string ReadSave() {
  foreach(string file in new[]{"save.json","save.backup.json"})try{string text=File.ReadAllText(Path.Combine(directory,file));if(Valid(text)){var c=(Dictionary<string,object>)json.Deserialize<Dictionary<string,object>>(text)["campaign"];lastChapter=Convert.ToInt32(c["chapter"]);return text;}}catch{}
  return null;
 }
 void Flush() {
  saveTimer.Stop();if(pending==null)return;string target=Path.Combine(directory,"save.json"),temporary=target+".tmp",backup=Path.Combine(directory,"save.backup.json");
  try {
   var data=json.Deserialize<Dictionary<string,object>>(pending);int chapter=Convert.ToInt32(((Dictionary<string,object>)data["campaign"])["chapter"]);
   if(chapter!=lastChapter&&File.Exists(target)&&Valid(File.ReadAllText(target)))File.Copy(target,backup,true);
   File.WriteAllText(temporary,pending,new System.Text.UTF8Encoding(false));if(File.Exists(target))File.Replace(temporary,target,null);else File.Move(temporary,target);
   lastChapter=chapter;pending=null;
  }catch(Exception error){errors.Add("save: "+error.Message);}
 }
 async void CloseRequested(object sender,FormClosingEventArgs e) {
  if(closing){Flush();return;}e.Cancel=true;closing=true;
  if(view.CoreWebView2!=null){await Dispatch("desktop-closing");await Task.Delay(180);}Flush();Close();
 }
 void Complete(object status) {
  if(verified)return;verified=true;verificationTimer.Stop();Flush();var data=status as Dictionary<string,object>;
  if(data==null||!data.ContainsKey("loaded")||!Convert.ToBoolean(data["loaded"])||Convert.ToString(data["medicines"])!="50"||Convert.ToInt32(data["limit"])!=45000)errors.Add("Incomplete game initialization.");
  string file=Environment.GetEnvironmentVariable("MENTAL_BALANCE_QA_OUTPUT")??Path.Combine(directory,"verification.json");
  File.WriteAllText(file,json.Serialize(new {status=errors.Count==0?"passed":"failed",version="0.4.0",packaged=true,host="WinForms/WebView2",runtime=view.CoreWebView2==null?null:view.CoreWebView2.Environment.BrowserVersionString,renderer=data,saveValid=Valid(ReadSave()),errors=errors}));
  Environment.ExitCode=errors.Count==0?0:1;closing=true;Close();
 }
 void Fail(string message) {errors.Add(message);if(verify){Complete(null);return;}MessageBox.Show(this,message,"精神配平師",MessageBoxButtons.OK,MessageBoxIcon.Error);closing=true;Close();}
}
