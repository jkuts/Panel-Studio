# Blends an edited image back into the original through a soft mask (white = take the edit, black = keep the original).
# Same result as ComfyUI's ImageCompositeMasked, run locally, so a fixed edit can be re-composited with a new mask
# without paying for another render.
#   .\Merge-MaskedImage.ps1 -Original panels\originals\m07.png -Edit candidates\m07_attempt1_raw.png -Mask masks\x_soft.png -Out candidates\m07_attempt2.png
param(
    [Parameter(Mandatory)] [string] $Original,
    [Parameter(Mandatory)] [string] $Edit,
    [Parameter(Mandatory)] [string] $Mask,
    [Parameter(Mandatory)] [string] $Out
)
Add-Type -AssemblyName System.Drawing
if (-not ('MaskMerge' -as [type])) {
    Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System; using System.Drawing; using System.Drawing.Imaging; using System.Runtime.InteropServices;
public static class MaskMerge {
    static byte[] Read(Bitmap b) {
        var d = b.LockBits(new Rectangle(0, 0, b.Width, b.Height), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
        var a = new byte[d.Stride * b.Height]; Marshal.Copy(d.Scan0, a, 0, a.Length); b.UnlockBits(d); return a;
    }
    public static Bitmap Merge(Bitmap o, Bitmap e, Bitmap m) {
        if (o.Width != e.Width || o.Height != e.Height || o.Width != m.Width || o.Height != m.Height) throw new Exception("Sizes differ");
        byte[] A = Read(o), B = Read(e), M = Read(m), R = new byte[A.Length];
        for (int i = 0; i < A.Length; i += 4) {
            double t = M[i + 2] / 255.0;  // red channel
            for (int k = 0; k < 3; k++) R[i + k] = (byte)Math.Round(A[i + k] * (1 - t) + B[i + k] * t);
            R[i + 3] = 255;
        }
        var r = new Bitmap(o.Width, o.Height, PixelFormat.Format32bppArgb);
        var d = r.LockBits(new Rectangle(0, 0, r.Width, r.Height), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);
        Marshal.Copy(R, 0, d.Scan0, R.Length); r.UnlockBits(d); return r;
    }
}
'@
}
$o = [Drawing.Bitmap]::new((Resolve-Path $Original).Path); $e = [Drawing.Bitmap]::new((Resolve-Path $Edit).Path); $m = [Drawing.Bitmap]::new((Resolve-Path $Mask).Path)
try {
    $r = [MaskMerge]::Merge($o, $e, $m)
    $full = [IO.Path]::GetFullPath($Out); $r.Save($full, [Drawing.Imaging.ImageFormat]::Png); $r.Dispose()
    "$full  ($($o.Width)x$($o.Height))"
} finally { $o.Dispose(); $e.Dispose(); $m.Dispose() }
