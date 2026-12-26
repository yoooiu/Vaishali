#!/usr/bin/env bash
set -uo pipefail

# Upload the published .NET API to MonsterASP.NET over FTPS.
# Set FTP_HOST, FTP_PORT, FTP_USER, FTP_PASS. Optional: FTP_REMOTE (default "wwwroot").
# Usage: FTP_HOST=... FTP_PORT=21 FTP_USER=... FTP_PASS=... scripts/deploy-api.sh /tmp/vaishali-publish

src="${1:-/tmp/vaishali-publish}"
remote="${FTP_REMOTE:-wwwroot}"

[ -d "$src" ] || { echo "Publish folder not found: $src"; exit 1; }
: "${FTP_HOST:?Set FTP_HOST}" "${FTP_PORT:?Set FTP_PORT}" "${FTP_USER:?Set FTP_USER}" "${FTP_PASS:?Set FTP_PASS}"

base="ftp://${FTP_HOST}:${FTP_PORT}/${remote}"
upload() {
  local file="$1" rel="$2" try
  for try in 1 2 3; do
    if curl -sS --fail --ssl-reqd --tlsv1.2 --tls-max 1.2 --ftp-pasv --disable-epsv --ftp-create-dirs --max-time 120 \
      --user "${FTP_USER}:${FTP_PASS}" -T "$file" "$base/$rel"; then
      return 0
    fi
    sleep 2
  done
  echo "Upload failed: $rel" >&2
  return 1
}

count=0
while IFS= read -r -d '' file; do
  rel="${file#"$src"/}"
  rel="${rel//\\//}"
  upload "$file" "$rel" || exit 1
  count=$((count + 1))
done < <(find "$src" -type f -print0)

echo "Uploaded ${count} files to ${FTP_HOST}/${remote}"
