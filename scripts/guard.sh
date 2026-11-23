#!/usr/bin/env bash
# コミット前チェック。スケジュール実行の各回で、コミットの直前に実行する。
# 違反があれば内容を表示して exit 1 で終わる。
#  1) projects/*/CHARTER.md と projects/*/source/ の変更・追加・削除を禁止
#  2) PROPOSALS.md の既存の「判定:」行の変更・削除を禁止
#  3) 新しく追加する「判定:」行は「判定: 未」だけを許可
set -uo pipefail
cd "$(git rev-parse --show-toplevel)" || exit 1

fail=0

# 1) 保護パス（未追跡ファイルも含めて確認）
while IFS= read -r line; do
  [ -z "$line" ] && continue
  path="${line:3}"
  path="${path##* -> }"   # リネームの場合は移動先
  path="${path#\"}"; path="${path%\"}"
  if [[ "$path" =~ ^projects/[^/]+/(CHARTER\.md|source(/|$)) ]]; then
    echo "GUARD: 利用者専用のファイルが変更されています: $path"
    fail=1
  fi
done < <(git -c core.quotepath=false status --porcelain --untracked-files=all)

# 2) 3) PROPOSALS.md の判定欄
if git rev-parse --verify -q HEAD >/dev/null; then
  diff_out="$(git -c core.quotepath=false diff HEAD -U0 -- 'projects/*/PROPOSALS.md')"
  removed="$(printf '%s\n' "$diff_out" | grep -vE '^---' | grep -E '^-[[:space:]]*判定:' || true)"
  added="$(printf '%s\n' "$diff_out" | grep -vE '^\+\+\+' | grep -E '^\+[[:space:]]*判定:' || true)"
  if [ -n "$removed" ]; then
    echo "GUARD: 既存の「判定:」行が変更または削除されています:"
    printf '%s\n' "$removed"
    fail=1
  fi
  bad_added="$(printf '%s\n' "$added" | grep -vE '^\+[[:space:]]*判定:[[:space:]]*未[[:space:]]*$' | grep -v '^$' || true)"
  if [ -n "$bad_added" ]; then
    echo "GUARD: 新しい提案の判定欄は「判定: 未」にしてください:"
    printf '%s\n' "$bad_added"
    fail=1
  fi
fi

if [ "$fail" -eq 0 ]; then
  echo "GUARD: OK"
fi
exit "$fail"
