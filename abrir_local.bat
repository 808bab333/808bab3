@echo off
title 808_bab3 — Vista Previa Local
echo Abriendo 808_bab3 en http://localhost:8778 ...
start "" "http://localhost:8778"
powershell -NoProfile -Command "$l = New-Object System.Net.HttpListener; $l.Prefixes.Add('http://localhost:8778/'); $l.Start(); $root = (Resolve-Path '%~dp0').Path; while ($l.IsListening) { $c = $l.GetContext(); $p = $c.Request.Url.AbsolutePath.TrimStart('/'); if (!$p) { $p = 'index.html' }; $f = Join-Path $root $p; if (Test-Path $f -PathType Leaf) { $ext = [IO.Path]::GetExtension($f).ToLower(); $mime = switch ($ext) { '.html' {'text/html; charset=utf-8'} '.css' {'text/css; charset=utf-8'} '.js' {'application/javascript; charset=utf-8'} '.json' {'application/json; charset=utf-8'} '.wav' {'audio/wav'} '.mp3' {'audio/mpeg'} default {'application/octet-stream'} }; $b = [IO.File]::ReadAllBytes($f); $c.Response.ContentType = $mime; $c.Response.ContentLength64 = $b.Length; $c.Response.OutputStream.Write($b, 0, $b.Length) } else { $c.Response.StatusCode = 404 }; $c.Response.OutputStream.Close() }"
pause
