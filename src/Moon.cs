using System;
using System.IO;
using System.Reflection;
using System.Windows.Forms;
using System.Drawing;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using System.Runtime.InteropServices;
using System.Linq;
class Entry {
 [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
 public static byte[] Get(string item) {
  using(var stream=Assembly.GetExecutingAssembly().GetManifestResourceStream(item)){
   if(stream==null)return null;
   using(var ms=new MemoryStream()){stream.CopyTo(ms);return ms.ToArray();}
  }
 }
 [STAThread] static void Main(string[] args) {
  AppDomain.CurrentDomain.AssemblyResolve+=(o,e)=>{
   var n=new AssemblyName(e.Name).Name;
   if(n!="Microsoft.Web.WebView2.Core"&&n!="Microsoft.Web.WebView2.WinForms")return null;
   return Assembly.Load(Get(n));
  };
  SetProcessDPIAware();
  Application.EnableVisualStyles();
  Application.SetCompatibleTextRenderingDefault(false);
  Open(args.Length>0 && args[0]=="--check");
 }
 [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.NoInlining)]
 static void Open(bool check){Application.Run(new Game(check));}
}
class Game:Form{
 WebView2 web=new WebView2();
 string root=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"PaperWishesMoon");
 bool verify;
 const string address="https://paperwishes.invalid/index.html";
 public Game(bool check){
  verify=check;
  Text="Paper Wishes - Moonlit Town · 剪纸寄愿";Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
  StartPosition=FormStartPosition.CenterScreen;
  BackColor=Color.FromArgb(255,239,210);
  var screen=Screen.PrimaryScreen.WorkingArea;
  int w=(int)Math.Min(screen.Width*0.9,(screen.Height-70)*1.77777);
  ClientSize=new Size(w,w*9/16);
  MinimumSize=new Size(560,345);
  if(verify){Opacity=0;ShowInTaskbar=false;}
  web.Dock=DockStyle.Fill;Controls.Add(web);
  Shown+=LoadGame;
 }
 void Cache(string name,string id){
  string path=Path.Combine(root,name);byte[] data=Entry.Get(id);
  if(!File.Exists(path)||!File.ReadAllBytes(path).SequenceEqual(data))File.WriteAllBytes(path,data);
 }
 async void LoadGame(object sender,EventArgs args){
  try{
   Directory.CreateDirectory(root);
   Cache("WebView2Loader.dll","loader");Cache("LICENSE.txt","license");Cache("NOTICE.txt","notice");
   CoreWebView2Environment.SetLoaderDllFolderPath(root);
   var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(root,"Profile"),null);
   await web.EnsureCoreWebView2Async(env);
   var view=web.CoreWebView2;
   view.Settings.AreDefaultContextMenusEnabled=false;view.Settings.IsZoomControlEnabled=false;
   view.Settings.AreDevToolsEnabled=false;view.Settings.IsStatusBarEnabled=false;
   view.Settings.AreBrowserAcceleratorKeysEnabled=false;
   view.NavigationStarting+=(s,e)=>{if(e.Uri!=address)e.Cancel=true;};
   view.AddWebResourceRequestedFilter("*",CoreWebView2WebResourceContext.All);
   view.WebResourceRequested+=(s,e)=>{
    e.Response=e.Request.Uri==address?env.CreateWebResourceResponse(new MemoryStream(Entry.Get("html")),200,"OK","Content-Type: text/html; charset=utf-8\r\nCache-Control: no-store"):env.CreateWebResourceResponse(null,404,"Missing","");
   };
   view.WebMessageReceived+=(s,e)=>{
    if(e.Source!=address)return;
    string msg=e.TryGetWebMessageAsString();
    if(msg.StartsWith("save:")){
     using(var d=new SaveFileDialog{Filter="PNG image|*.png",FileName="Paper-Wishes.png",DefaultExt="png",AddExtension=true}){
      if(d.ShowDialog(this)==DialogResult.OK){
       try{File.WriteAllBytes(d.FileName,Convert.FromBase64String(msg.Substring(5)));view.PostWebMessageAsString("ok");}
       catch(Exception){view.PostWebMessageAsString("failed");}
      }
     }
    }
    if(msg=="fullscreen"){
     bool full=FormBorderStyle!=FormBorderStyle.None;
     WindowState=FormWindowState.Normal;
     FormBorderStyle=full?FormBorderStyle.None:FormBorderStyle.Sizable;
     if(full)WindowState=FormWindowState.Maximized;
    }
   };
   if(verify)view.NavigationCompleted+=async(s,e)=>{
    try{
     await System.Threading.Tasks.Task.Delay(950);
     var result=await view.ExecuteScriptAsync("(()=>{let t=document.querySelector('main').innerText;act('roam');let a=mode;act('studio');return [t,a,mode,disc.length,document.querySelectorAll('canvas').length,card().toDataURL().length]})()");
     File.WriteAllText(Path.Combine(root,"test.txt"),result);
    }finally{Close();}
   };
   view.Navigate(address);web.Focus();
  }catch(Exception ex){
   if(verify){File.WriteAllText(Path.Combine(root,"test.txt"),ex.ToString());Close();return;}
   try{
    Cache("Paper Wishes - Moonlit Town.html","html");
    System.Diagnostics.Process.Start(Path.Combine(root,"Paper Wishes - Moonlit Town.html"));
   }catch{MessageBox.Show("请使用浏览器打开随附的单文件 HTML 版。\n"+ex.Message);}
   Close();
  }
 }
}
