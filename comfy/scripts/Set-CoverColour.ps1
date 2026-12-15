# Recolours an object (e.g. a book cover) in place, without AI: keeps every line, shadow and highlight, only the hue changes.
# Each cover pixel's brightness, relative to the cover's average, is mapped onto a target colour taken from a reference patch.
#   -Points : polygon around the object (may run over hands; they are protected below)
#   -Keep   : rough polygons of things to never touch (hands), separated by '|'
#   -Band   : pixels within this many px of a Keep outline are recoloured only if their hue is on the cover side, not the skin side
#             (-1 = judge every pixel by hue; use when cover and skin hues are far apart)
#   -CoverRect / -SkinRect / -TargetRect 'x,y,w,h' : clean patches of the current cover, of skin, and of the wanted colour (in -TargetImage)
# Writes the recoloured panel and the mask it used (white = recoloured).
param(
    [Parameter(Mandatory)] [string] $Panel,
    [Parameter(Mandatory)] [string] $Out,
    [Parameter(Mandatory)] [string] $MaskOut,
    [Parameter(Mandatory)] [string] $Points,
    [string] $Keep = '',
    [Parameter(Mandatory)] [string] $CoverRect,
    [Parameter(Mandatory)] [string] $TargetImage,
    [Parameter(Mandatory)] [string] $TargetRect,
    [Parameter(Mandatory)] [string] $SkinRect,
    [int] $Band = 14
)
Add-Type -AssemblyName System.Drawing
if (-not ('CoverColour' -as [type])) {
    Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System; using System.Drawing; using System.Drawing.Imaging; using System.Runtime.InteropServices;
public static class CoverColour {
    public static byte[] Read(Bitmap b) { var d = b.LockBits(new Rectangle(0,0,b.Width,b.Height), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb); var a = new byte[b.Width*b.Height*4]; Marshal.Copy(d.Scan0, a, 0, a.Length); b.UnlockBits(d); return a; }
    public static Bitmap Write(byte[] a, int w, int h) { var r = new Bitmap(w, h, PixelFormat.Format32bppArgb); var d = r.LockBits(new Rectangle(0,0,w,h), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb); Marshal.Copy(a, 0, d.Scan0, a.Length); r.UnlockBits(d); return r; }
    // mean B,G,R,L and median r-g, g-b of a rect
    public static double[] Stats(byte[] a, int w, int x0, int y0, int rw, int rh) {
        double b=0,g=0,r=0; int n=0; var rg = new System.Collections.Generic.List<int>(); var gb = new System.Collections.Generic.List<int>();
        for (int y=y0; y<y0+rh; y++) for (int x=x0; x<x0+rw; x++) { int i=(y*w+x)*4; b+=a[i]; g+=a[i+1]; r+=a[i+2]; n++; rg.Add(a[i+2]-a[i+1]); gb.Add(a[i+1]-a[i]); }
        rg.Sort(); gb.Sort();
        return new double[]{ b/n, g/n, r/n, (b+g+r)/(3*n), rg[rg.Count/2], gb[gb.Count/2] };
    }
    public static string Run(Bitmap src, Bitmap region, Bitmap keep, double[] cover, double[] target, int band, double thr, out Bitmap result, out Bitmap mask) {
        int W = src.Width, H = src.Height; byte[] S = Read(src), R = Read(region), K = Read(keep);
        bool[] kp = new bool[W*H]; for (int i=0;i<W*H;i++) kp[i] = K[i*4+2] > 128;
        // distance (chebyshev, capped) to the nearest keep pixel
        int[] dist = new int[W*H]; for (int i=0;i<W*H;i++) dist[i] = kp[i] ? 0 : 999;
        for (int pass=0; pass<Math.Max(0, band+1); pass++) for (int y=0;y<H;y++) for (int x=0;x<W;x++) { int i=y*W+x; if (dist[i]==0) continue; int best=dist[i];
            for (int dy=-1;dy<=1;dy++) for (int dx=-1;dx<=1;dx++) { int xx=x+dx, yy=y+dy; if (xx<0||yy<0||xx>=W||yy>=H) continue; int v=dist[yy*W+xx]+1; if (v<best) best=v; } dist[i]=best; }
        byte[] O = (byte[])S.Clone(); byte[] M = new byte[W*H*4]; int changed=0, bandTaken=0;
        for (int y=0;y<H;y++) for (int x=0;x<W;x++) { int p=y*W+x, i=p*4; M[i+3]=255;
            if (R[i+2] < 128 || kp[p]) continue;
            int b=S[i], g=S[i+1], r=S[i+2]; double L=(b+g+r)/3.0;
            if (L > 215 && (g-b) < 22) continue;                       // page paper
            if (r < g || (g-b) < 6) continue;                          // not a warm cover tone (hoodie, sky, lines)
            if (band < 0 || dist[p] <= band) { // near a hand (or everywhere when band < 0): only pixels whose hue ratio is on the cover side
                if (L < 70 || (r-g) > thr * (g-b)) continue; bandTaken++; }
            double k = L / cover[3];
            O[i]   = (byte)Math.Max(0, Math.Min(255, Math.Round(target[0]*k)));
            O[i+1] = (byte)Math.Max(0, Math.Min(255, Math.Round(target[1]*k)));
            O[i+2] = (byte)Math.Max(0, Math.Min(255, Math.Round(target[2]*k)));
            M[i]=M[i+1]=M[i+2]=255; changed++; }
        result = Write(O, W, H); mask = Write(M, W, H);
        return string.Format("recoloured {0} px ({1} in the hand band)", changed, bandTaken);
    }
}
'@
}
function Get-Poly([string]$s) { , @(foreach ($p in ($s.Trim() -split '\s+')) { $xy = $p -split ','; New-Object Drawing.PointF ([float]$xy[0]), ([float]$xy[1]) }) }
function Get-Rect([string]$s) { , @($s -split ',' | ForEach-Object { [int]$_ }) }
$src = [Drawing.Bitmap]::new((Resolve-Path $Panel).Path); $W = $src.Width; $H = $src.Height
$reg = New-Object Drawing.Bitmap $W, $H; $g = [Drawing.Graphics]::FromImage($reg); $g.Clear([Drawing.Color]::Black); $g.FillPolygon([Drawing.Brushes]::White, [Drawing.PointF[]](Get-Poly $Points)); $g.Dispose()
$kb = New-Object Drawing.Bitmap $W, $H; $g = [Drawing.Graphics]::FromImage($kb); $g.Clear([Drawing.Color]::Black)
foreach ($poly in ($Keep -split '\|' | Where-Object { $_.Trim() })) { $g.FillPolygon([Drawing.Brushes]::White, [Drawing.PointF[]](Get-Poly $poly)) }; $g.Dispose()
$cr = Get-Rect $CoverRect; $tr = Get-Rect $TargetRect
$cover = [CoverColour]::Stats([CoverColour]::Read($src), $W, $cr[0], $cr[1], $cr[2], $cr[3])
$tb = [Drawing.Bitmap]::new((Resolve-Path $TargetImage).Path); $target = [CoverColour]::Stats([CoverColour]::Read($tb), $tb.Width, $tr[0], $tr[1], $tr[2], $tr[3]); $tb.Dispose()
# target colour scaled so the cover's average brightness maps to the target's average brightness
$t = @($target[0], $target[1], $target[2])
# hue ratio (r-g)/(g-b): low for olive/beige cover, high for skin; the threshold sits halfway
$sr = Get-Rect $SkinRect; $skin = [CoverColour]::Stats([CoverColour]::Read($src), $W, $sr[0], $sr[1], $sr[2], $sr[3])
$rc = $cover[4] / [Math]::Max(1, $cover[5]); $rs = $skin[4] / [Math]::Max(1, $skin[5]); $thr = ($rc + $rs) / 2
$res = $null; $msk = $null
$info = [CoverColour]::Run($src, $reg, $kb, $cover, $t, $Band, $thr, [ref]$res, [ref]$msk)
$info = ("hue ratio cover {0:0.00} / skin {1:0.00} -> threshold {2:0.00}; " -f $rc, $rs, $thr) + $info
$res.Save([IO.Path]::GetFullPath($Out), [Drawing.Imaging.ImageFormat]::Png); $msk.Save([IO.Path]::GetFullPath($MaskOut), [Drawing.Imaging.ImageFormat]::Png)
$res.Dispose(); $msk.Dispose(); $reg.Dispose(); $kb.Dispose(); $src.Dispose()
"cover avg RGB {0:0},{1:0},{2:0} (r-g {3}, g-b {4}) -> target RGB {5:0},{6:0},{7:0}; {8}" -f $cover[2], $cover[1], $cover[0], $cover[4], $cover[5], $target[2], $target[1], $target[0], $info
