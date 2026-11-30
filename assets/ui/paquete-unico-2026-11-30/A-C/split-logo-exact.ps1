Add-Type -AssemblyName System.Drawing

$source = 'C:\Users\marco\cf-paquete-unico\assets\ui\marca-v3\produccion-C\C-cf-tenedor-1024.png'
$outDir = 'C:\Users\marco\cf-paquete-unico\assets\ui\paquete-unico-2026-11-30\A-C\C-capas-animacion'

$code = @'
using System;
using System.Drawing;
using System.Drawing.Imaging;

public static class ExactLogoSplitter {
  static float Hue(Color c) { return c.GetHue(); }
  static float Sat(Color c) { return c.GetSaturation(); }
  static float Bri(Color c) { return c.GetBrightness(); }

  public static void Run(string source, string outDir) {
    using (var src = new Bitmap(source)) {
      int w=src.Width, h=src.Height, n=w*h;
      byte[] label=new byte[n]; // 1=C, 2=F, 3=shadow
      int[] queue=new int[n]; int qHead=0, qTail=0;
      for (int y=0; y<h; y++) for (int x=0; x<w; x++) {
        var c=src.GetPixel(x,y); if(c.A==0) continue;
        float hue=Hue(c), sat=Sat(c), bri=Bri(c);
        byte l=0;
        if(y>=850 && bri<=0.28f) l=3;
        else if((hue<=35f || hue>=345f) && sat>=0.30f && c.R>c.G*1.15f) l=1;
        else if(hue>=75f && hue<=175f && sat>=0.20f && c.G>=c.R*0.60f) l=2;
        if(l!=0) { int i=y*w+x; label[i]=l; queue[qTail++]=i; }
      }
      int[] dx={-1,1,0,0,-1,1,-1,1}; int[] dy={0,0,-1,1,-1,-1,1,1};
      while(qHead<qTail) {
        int i=queue[qHead++], x=i%w, y=i/w; byte l=label[i];
        for(int k=0;k<8;k++) { int nx=x+dx[k], ny=y+dy[k]; if(nx<0||ny<0||nx>=w||ny>=h) continue;
          int ni=ny*w+nx; if(label[ni]!=0) continue; var p=src.GetPixel(nx,ny); if(p.A==0) continue;
          label[ni]=l; queue[qTail++]=ni;
        }
      }
      // Any rare opaque island without a material seed belongs to the physical shadow.
      for(int i=0;i<n;i++) if(label[i]==0) { int x=i%w,y=i/w; if(src.GetPixel(x,y).A>0) label[i]=3; }

      using(var cLayer=new Bitmap(w,h,PixelFormat.Format32bppArgb))
      using(var fLayer=new Bitmap(w,h,PixelFormat.Format32bppArgb))
      using(var shadow=new Bitmap(w,h,PixelFormat.Format32bppArgb))
      using(var glint=new Bitmap(w,h,PixelFormat.Format32bppArgb))
      using(var recomposed=new Bitmap(w,h,PixelFormat.Format32bppArgb)) {
        for(int y=0;y<h;y++) for(int x=0;x<w;x++) { int i=y*w+x; var p=src.GetPixel(x,y);
          if(label[i]==1) { cLayer.SetPixel(x,y,p); recomposed.SetPixel(x,y,p); }
          else if(label[i]==2) { fLayer.SetPixel(x,y,p); recomposed.SetPixel(x,y,p); }
          else if(label[i]==3) { shadow.SetPixel(x,y,p); recomposed.SetPixel(x,y,p); }
          if(p.A>0 && Bri(p)>=0.66f && Sat(p)<=0.58f && Hue(p)>=25f && Hue(p)<=65f) glint.SetPixel(x,y,p);
        }
        cLayer.Save(System.IO.Path.Combine(outDir,"01-C-sola-1024.png"),ImageFormat.Png);
        fLayer.Save(System.IO.Path.Combine(outDir,"02-F-sola-1024.png"),ImageFormat.Png);
        shadow.Save(System.IO.Path.Combine(outDir,"03-sombra-1024.png"),ImageFormat.Png);
        glint.Save(System.IO.Path.Combine(outDir,"04-brillo-1024.png"),ImageFormat.Png);
        recomposed.Save(System.IO.Path.Combine(outDir,"05-control-recompuesto-1024.png"),ImageFormat.Png);
      }
    }
  }
}
'@

$asmDir = Split-Path ([System.Drawing.Bitmap].Assembly.Location)
$refs = @(
  [System.Drawing.Bitmap].Assembly.Location,
  [System.Drawing.Color].Assembly.Location,
  (Join-Path $asmDir 'System.Private.Windows.Core.dll'),
  (Join-Path $asmDir 'System.Private.Windows.GdiPlus.dll'),
  (Join-Path $asmDir 'System.Collections.dll')
)
Add-Type -TypeDefinition $code -ReferencedAssemblies $refs
[ExactLogoSplitter]::Run($source,$outDir)
Write-Host 'Exact logo layers created.'
