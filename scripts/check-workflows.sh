#!/usr/bin/env bash
set -euo pipefail

temp_dir="$(mktemp -d "${RUNNER_TEMP:-${TMPDIR:-/tmp}}/actionlint.XXXXXXXX")"
trap 'rm -rf -- "$temp_dir"' EXIT
archive="actionlint_1.7.7_linux_amd64.tar.gz"
curl --fail --silent --show-error --location --output "$temp_dir/$archive" \
  "https://github.com/rhysd/actionlint/releases/download/v1.7.7/$archive"
printf '%s  %s\n' '023070a287cd8cccd71515fedc843f1985bf96c436b7effaecce67290e7e0757' "$temp_dir/$archive" | sha256sum --check
tar -xzf "$temp_dir/$archive" -C "$temp_dir" actionlint
"$temp_dir/actionlint" .github/workflows/*.yml
