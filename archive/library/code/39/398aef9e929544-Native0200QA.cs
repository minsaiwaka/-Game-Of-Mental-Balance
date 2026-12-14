using System;
using System.IO;
using System.Diagnostics;
class Native0130QA {
 [STAThread] static int Main(){
  string root=@"C:\Users\USER\Documents\Codex\2026-10-19\zuo";
  var p=new ProcessStartInfo(Path.Combine(root,@"outputs\精神配平師-0.20.0\release-assets\精神配平師-0.20.0-release.exe"),"--qa-ui");
  p.UseShellExecute=false;p.CreateNoWindow=true;p.WindowStyle=ProcessWindowStyle.Hidden;
  p.WorkingDirectory=root;p.EnvironmentVariables["MENTAL_BALANCE_QA_DATA"]=Path.Combine(root,@"work\desktop0200-qa");
  p.EnvironmentVariables["TEMP"]=p.EnvironmentVariables["TMP"]=Path.Combine(root,@"work\desktop0200-temp");
  try{using(var game=Process.Start(p)){game.WaitForExit();File.WriteAllText(Path.Combine(root,@"work\desktop0200-exit.txt"),game.ExitCode.ToString());return game.ExitCode;}}
  catch(Exception e){File.WriteAllText(Path.Combine(root,@"work\desktop0200-launch-error.txt"),e.ToString());return 1;}
 }
}
