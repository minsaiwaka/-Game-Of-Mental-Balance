using System;
using System.Diagnostics;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Text;
using System.Threading;
using System.Windows.Forms;

[assembly: AssemblyTitle("精神配平師")]
[assembly: AssemblyProduct("精神配平師")]
[assembly: AssemblyDescription("精神配平師 · 便攜版")]
[assembly: AssemblyVersion("0.24.0.0")]
[assembly: AssemblyFileVersion("0.24.0.0")]

// Optional x64 packaging wrapper. It never changes Electron's sandbox settings.
internal static class PortableLauncher
{
    private static string Quote(string value)
    {
        var result = new StringBuilder("\"");
        int slashes = 0;
        foreach (char c in value)
        {
            if (c == '\\') { slashes++; continue; }
            if (c == '"') result.Append('\\', slashes * 2 + 1);
            else result.Append('\\', slashes);
            result.Append(c); slashes = 0;
        }
        result.Append('\\', slashes * 2); result.Append('"');
        return result.ToString();
    }

    [STAThread]
    private static int Main(string[] args)
    {
        string temporaryRoot = Path.GetFullPath(Path.GetTempPath());
        string directory = Path.GetFullPath(Path.Combine(temporaryRoot, "MentalBalance-0130-" + Guid.NewGuid().ToString("N")));
        string boundary = temporaryRoot.TrimEnd(Path.DirectorySeparatorChar) + Path.DirectorySeparatorChar;
        if (!directory.StartsWith(boundary, StringComparison.OrdinalIgnoreCase)) return 1;
        try
        {
            Directory.CreateDirectory(directory);
            string prefix = directory + Path.DirectorySeparatorChar;
            using (Stream payload = Assembly.GetExecutingAssembly().GetManifestResourceStream("MentalBalance.Payload"))
            {
                if (payload == null) throw new InvalidDataException("Missing game payload.");
                using (var archive = new ZipArchive(payload, ZipArchiveMode.Read))
                {
                    foreach (var entry in archive.Entries)
                    {
                        string target = Path.GetFullPath(Path.Combine(directory, entry.FullName));
                        if (!target.StartsWith(prefix, StringComparison.OrdinalIgnoreCase)) throw new InvalidDataException("Invalid archive path.");
                        if (entry.FullName.EndsWith("/") || entry.FullName.EndsWith("\\")) { Directory.CreateDirectory(target); continue; }
                        Directory.CreateDirectory(Path.GetDirectoryName(target));
                        entry.ExtractToFile(target, false);
                    }
                }
            }
            var arguments = new StringBuilder();
            foreach (string argument in args) { if (arguments.Length > 0) arguments.Append(' '); arguments.Append(Quote(argument)); }
            var info = new ProcessStartInfo(Path.Combine(directory, "精神配平師.exe"), arguments.ToString());
            info.WorkingDirectory = directory; info.UseShellExecute = false;
            info.CreateNoWindow = true; info.WindowStyle = ProcessWindowStyle.Hidden;
            using (Process game = Process.Start(info)) { game.WaitForExit(); return game.ExitCode; }
        }
        catch (Exception error)
        {
            MessageBox.Show("遊戲未能啟動。\n" + error.Message, "精神配平師", MessageBoxButtons.OK, MessageBoxIcon.Error);
            return 1;
        }
        finally
        {
            // Delete only this launch's checked, generated temporary directory.
            if (directory.StartsWith(boundary, StringComparison.OrdinalIgnoreCase))
                for (int attempt = 0; attempt < 3; attempt++)
                    try { if (Directory.Exists(directory)) Directory.Delete(directory, true); break; }
                    catch { Thread.Sleep(250); }
        }
    }
}
