#!/bin/bash
# Use bash <path>, never direct execution. The install.sh launcher loop skips
# render.sh, so its execute bit is unreliable (ADR-017 rule 2).
set -uC
umask 077
trap '' XFSZ
export LC_ALL=C
unset CDPATH CLICOLOR CLICOLOR_FORCE LS_COLWIDTHS BLOCKSIZE
shopt -u nocasematch
shopt -u patsub_replacement 2>/dev/null || :

fail() {
  printf '%s\n' "$1" >&2
  exit 1
}

invalid() {
  fail 'Invalid or incomplete report records.'
}

valid=$'^([\t -~]|[\xc2-\xdf][\x80-\xbf]|\xe0[\xa0-\xbf][\x80-\xbf]|[\xe1-\xec\xee-\xef][\x80-\xbf]{2}|\xed[\x80-\x9f][\x80-\xbf]|\xf0[\x90-\xbf][\x80-\xbf]{2}|[\xf1-\xf3][\x80-\xbf]{3}|\xf4[\x80-\x8f][\x80-\xbf]{2})*$'
state=start
group=
body=
content=no

close_group() {
  case $group in
    step) body+='</ol>' ;;
    line) body+='</pre>' ;;
  esac
  group=
}

record() {
  local kind=${1%% *} value=${1#* }
  [[ $1 =~ $valid ]] || invalid
  case $kind in
    end|done) [[ $kind == "$1" ]] || invalid ;;
    line) [[ $1 != "$kind" ]] || invalid ;;
    *) [[ $1 != "$kind" && $value == *[![:space:]]* ]] || invalid ;;
  esac
  value=${value//&/&amp;}
  value=${value//</&lt;}
  value=${value//>/&gt;}
  value=${value//\"/&quot;}
  value=${value//\'/'&#39;'}
  [[ $kind == "$group" ]] || close_group
  case $state:$kind in
    start:title)
      title=$value
      body="<header><h1>$value</h1>"
      state=lead ;;
    lead:warning) body+="<aside>$value</aside>" ;;
    lead:summary)
      body+="<p class=\"summary\">$value</p>"
      state=action ;;
    action:action)
      body+="<p class=\"action\">$value</p></header>"
      state=first ;;
    first:section|body:section)
      if [[ $state == body ]]; then
        [[ $content == yes ]] || invalid
        body+='</section>'
      fi
      body+="<section><h2>$value</h2>"
      content=no
      state=body ;;
    body:text)
      body+="<p>$value</p>"
      content=yes ;;
    body:step)
      [[ $group == step ]] || body+='<ol>'
      group=step
      body+="<li>$value</li>"
      content=yes ;;
    body:line)
      [[ $group == line ]] && body+=$'\n' || body+='<pre><span></span>'
      group=line
      body+="$value"
      [[ -z $value ]] || content=yes ;;
    body:table)
      body+="<div tabindex=\"0\"><table><caption>$value</caption><thead><tr>"
      columns=0
      cells=0
      state=head ;;
    head:column)
      (( ++columns <= 6 )) || invalid
      body+="<th scope=\"col\">$value</th>" ;;
    head:cell|rows:cell)
      (( columns >= 2 )) || invalid
      [[ $state == rows ]] || body+='</tr></thead><tbody>'
      state=rows
      (( cells % columns )) || body+='<tr>'
      body+="<td>$value</td>"
      (( ++cells % columns )) || body+='</tr>' ;;
    rows:end)
      (( cells % columns == 0 )) || invalid
      body+='</tbody></table></div>'
      state=body
      content=yes ;;
    body:done)
      [[ $content == yes ]] || invalid
      body+='</section>'
      state=complete ;;
    *) invalid ;;
  esac
}

IFS= read -r -d '' input && invalid
{ exec 5<<< "${input%$'\n'}"; } 2>/dev/null || fail 'Cannot prepare report input. Cause unknown.'
while IFS= read -r row; do
  record "$row"
done <&5
exec 5<&-
[[ $state == complete ]] || invalid

html='<!doctype html>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; style-src &#39;unsafe-inline&#39;; base-uri &#39;none&#39;; form-action &#39;none&#39;">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>'"$title"'</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#f1f4f6;color:#162e40;font:1.05rem/1.55 system-ui,sans-serif;overflow-wrap:anywhere}
main{max-width:64rem;margin:auto;padding:4vw 2vw}
header,section{padding:clamp(1rem,4vw,2.5rem);border-radius:1rem;background:white;margin-bottom:1rem}
header{background:#112f43;color:white}
h1,h2,caption{margin:0 0 .75rem;line-height:1.2;letter-spacing:-.02em;text-align:start}
h1{font-size:clamp(1.7rem,5vw,3rem)}
.summary{font-size:1.25rem}
aside,.action{padding:.8rem 1rem;border-inline-start:.35rem solid #b95800;background:#fff0ce;color:#532400;font-weight:650;margin:.65rem 0}
.action{background:#c9f6e8;color:#103e39;border-color:#25a28a}
p,aside,li,pre,th,td,caption,h1,h2{white-space:pre-wrap}
pre{font: .94rem/1.6 ui-monospace,monospace;background:#f1f4f6;padding:1rem}
ol{padding-inline-start:2rem}
li{border-inline-start:2px solid #8abcb8;padding:.55rem 1rem}
li::marker{font-weight:bold;color:#06615a}
div{overflow-x:auto}
table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;text-align:start}
caption{font-weight:bold}
th,td{min-width:9rem;vertical-align:top;text-align:start;padding:.7rem;border-bottom:1px solid #b4c5ce}
th{background:#17465a;color:white}
tr:nth-child(even){background:#edf5f7}
</style>
<main dir="auto">'"$body"'</main>'

cd -P . || fail 'Cannot resolve project root.'
root=$PWD
[[ $root != / && $root != *[[:cntrl:]]* && -d .fkit && ! -L .fkit ]] ||
  fail 'Expected a real .fkit directory at the project root.'
cd -P .fkit 2>/dev/null || fail 'Cannot enter .fkit.'
root_id=$(ls -id .. 2>/dev/null) && [[ $root_id =~ ^[0-9]+[[:space:]][.][.]$ ]] ||
  fail 'Cannot identify project root.'
file=report-$RANDOM-$RANDOM-$RANDOM.html
path=.fkit/$file

check_directory() {
  [[ $(ls -id .. 2>/dev/null) == "$root_id" && $(pwd -P) == "$root/.fkit" &&
     ! -L $root && .. -ef "$root" && ! -L $root/.fkit && . -ef "$root/.fkit" ]] ||
    fail 'Report location changed.'
}

git_error() {
  fail 'Cannot verify Git exclusion and an untracked destination.'
}

check_git() {
  local ancestor=$root repo= top result target prefix=
  [[ ! -e .git && ! -L .git ]] || git_error
  [[ ! -e HEAD || ! -d objects ]] || git_error
  [[ -z ${GIT_DIR+x}${GIT_WORK_TREE+x}${GIT_INDEX_FILE+x}${GIT_COMMON_DIR+x} ]] || git_error
  [[ -z ${GIT_LITERAL_PATHSPECS+x}${GIT_GLOB_PATHSPECS+x}${GIT_NOGLOB_PATHSPECS+x}${GIT_ICASE_PATHSPECS+x} ]] || git_error
  while :; do
    [[ -x $ancestor ]] || git_error
    if [[ -e $ancestor/.git || -L $ancestor/.git ]]; then
      [[ -z $repo ]] || git_error
      repo=$ancestor
    fi
    [[ ! -e $ancestor/HEAD || ! -d $ancestor/objects ]] || git_error
    [[ $ancestor != / ]] || break
    ancestor=${ancestor%/*}
    ancestor=${ancestor:-/}
  done
  [[ -n $repo ]] || return 0
  [[ -z ${GIT_CONFIG+x}${GIT_CONFIG_COUNT+x}${GIT_CONFIG_PARAMETERS+x} ]] || git_error
  [[ -z ${GIT_CONFIG_GLOBAL+x}${GIT_CONFIG_SYSTEM+x}${GIT_CONFIG_NOSYSTEM+x} ]] || git_error
  top=$(git -C "$root" rev-parse --show-toplevel 2>/dev/null) || git_error
  [[ $top == "$repo" ]] || git_error
  for target in .fkit/ "$path"; do
    result=$(git -C "$root" check-ignore -q -- "$target" 2>/dev/null) || git_error
    [[ -z $result ]] || git_error
    result=$(
      unset HOME XDG_CONFIG_HOME || exit 1
      GIT_CONFIG_NOSYSTEM=1 GIT_CONFIG_GLOBAL=/dev/null git -C "$root" check-ignore -q -- "$target" 2>/dev/null
    ) || git_error
    [[ -z $result ]] || git_error
  done
  [[ $root == "$repo" ]] || prefix=${root#"${repo%/}/"}/
  result=$(git -C "$repo" ls-files --cached -- ":(top,icase,literal)$prefix$path" 2>/dev/null) || git_error
  [[ -z $result ]] || git_error
}

check_directory
check_git
flags=-ildn
if [[ ${BASH_VERSINFO[5]} == *darwin* ]]; then
  flags+=e
  parent=$(ls -ldne . 2>&1) && [[ $parent == d* && $parent != *file_inherit* ]] ||
    fail 'Cannot verify report file privacy.'
fi

check_file() {
  local listing
  listing=$(ls "$flags" "$file" 2>&1) || fail 'Cannot inspect report file.'
  [[ $listing != *$'\n'* && $listing =~ ^[[:space:]]*([0-9]+)[[:space:]]+-rw-------[@.]?[[:space:]]+1[[:space:]] &&
     ${BASH_REMATCH[1]} == "$identity" && -O $file && -f $file && ! -L $file ]] ||
    fail 'Cannot verify report file identity and privacy.'
  check_directory
  [[ $(ls -id "$file" 2>/dev/null) == "$identity $file" && ! -L $file ]] ||
    fail 'Report location changed.'
}

save() (
  descriptor=$(ls -idL /dev/fd/3 2>/dev/null) || fail 'Cannot identify open report file.'
  identity=${descriptor% /dev/fd/3}
  [[ $identity =~ ^[0-9]+$ && -f /dev/fd/3 ]] || fail 'Cannot identify open report file.'
  check_file
  if [[ ${BASH_VERSINFO[5]} == *linux* && -L /proc/self/fd/3 ]]; then
    trap ': 2>/dev/null >| /proc/self/fd/3 || :' EXIT
  fi
  (printf '%s' "$html") >&3 2>/dev/null || fail 'Cannot write complete report. Cause unknown.'
  check_file
  { exec 4< "$file"; } 2>/dev/null || fail 'Cannot open report for verification.'
  [[ $(ls -idL /dev/fd/4 2>/dev/null) == "$identity /dev/fd/4" ]] || fail 'Report location changed.'
  IFS= read -r -d '' saved <&4 && fail 'Cannot verify report bytes.'
  [[ $html == "$saved" ]] || fail 'Cannot verify report bytes.'
  check_git
  check_file
  trap - EXIT
)

check_directory
[[ ! -e $file && ! -L $file ]] || fail 'Report target already exists.'
{ exec 3>"$file"; } 2>/dev/null || fail 'Cannot create report file. Cause unknown.'
save >/dev/null || fail 'A private file containing part or all of the report may remain under .fkit/.'
trap '' PIPE
(printf '%s\n' "$path") 2>/dev/null ||
  fail 'Cannot deliver report path. The verified file was retained under .fkit/.'
