param([Parameter(Mandatory)][string]$Server, [Parameter(Mandatory)][ValidatePattern('^[a-zA-Z0-9.-]+$')][string]$Domain, [string]$Config='deploy')
$ErrorActionPreference='Stop'
$PSNativeCommandUseErrorActionPreference=$true
Set-Location "$PSScriptRoot/.."
$release = git rev-parse --verify HEAD
if ($release -notmatch '^[a-f0-9]{40}$' -or (git status --porcelain)) {throw 'Commit all changes before publish'}
npm.cmd run balance
npm.cmd run build
$dir='/opt/docker/sciencemanager1900'
ssh $Server "mkdir -p $dir/site/assets/v4 $dir/site/$release"
scp "$Config/compose.yml" "$Config/default.conf" "${Server}:$dir/"
$assets = (Get-ChildItem apps/web/dist/assets -File | Where-Object Extension -In ".js",".css",".woff",".woff2",".png",".webmanifest").FullName
scp @assets "${Server}:$dir/site/assets/"
$v4Assets = (Get-ChildItem apps/web/dist/assets/v4 -File | Where-Object Extension -In ".png",".jpg").FullName
scp @v4Assets "${Server}:$dir/site/assets/v4/"
scp apps/web/dist/index.html apps/web/dist/sw.js "${Server}:$dir/site/$release/"
ssh $Server "cd $dir && export GAME_DOMAIN=$Domain && docker compose config -q && ln -sfn $release site/next && mv -Tf site/next site/current && docker compose up -d && docker compose exec -T game nginx -t && docker compose exec -T game nginx -s reload"


