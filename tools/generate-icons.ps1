Add-Type -AssemblyName System.Drawing

$iconDir = Join-Path $PSScriptRoot '..\public\icons'
New-Item -ItemType Directory -Force -Path $iconDir | Out-Null

foreach ($size in @(192, 512)) {
    $bitmap = [System.Drawing.Bitmap]::new($size, $size)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $graphics.ScaleTransform($size / 128, $size / 128)
    $wine = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(107, 32, 53))
    $paper = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 248, 237))
    $coral = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(232, 117, 105))
    $popcorn = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 241, 187))
    $graphics.FillRectangle($wine, 0, 0, 128, 128)
    $graphics.FillRectangle($paper, 26, 27, 69, 77)
    $graphics.FillRectangle($coral, 34, 27, 8, 77)
    $graphics.FillRectangle($wine, 49, 42, 30, 3)
    $graphics.FillRectangle($wine, 49, 51, 18, 3)
    $graphics.FillEllipse($popcorn, 56, 49, 17, 18)
    $graphics.FillEllipse($popcorn, 65, 43, 18, 23)
    $graphics.FillEllipse($popcorn, 77, 47, 19, 20)
    $graphics.FillEllipse($popcorn, 86, 54, 13, 15)
    $bucket = [System.Drawing.Point[]]@(
        [System.Drawing.Point]::new(59, 66),
        [System.Drawing.Point]::new(94, 66),
        [System.Drawing.Point]::new(89, 95),
        [System.Drawing.Point]::new(65, 95)
    )
    $graphics.FillPolygon($coral, $bucket)
    $graphics.DrawLine([System.Drawing.Pen]::new($paper, 5), 71, 68, 74, 93)
    $graphics.DrawLine([System.Drawing.Pen]::new($paper, 5), 83, 68, 80, 93)
    $graphics.FillEllipse($coral, 66, 54, 6, 6)
    $graphics.FillEllipse($coral, 80, 52, 6, 6)
    $bitmap.Save((Join-Path $iconDir "icon-$size.png"), [System.Drawing.Imaging.ImageFormat]::Png)
    foreach ($brush in @($wine, $paper, $coral, $popcorn)) { $brush.Dispose() }
    $graphics.Dispose()
    $bitmap.Dispose()
}
