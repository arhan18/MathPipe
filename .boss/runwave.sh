#!/usr/bin/env bash
# usage: bash .boss/runwave.sh NN-name:path/to/out.tsx ...
cd "$(dirname "$0")/.."
for pair in "$@"; do
  b="${pair%%:*}"; out="${pair#*:}"
  cat .boss/briefs/_rules.md ".boss/briefs/$b.md" > ".boss/briefs/$b.full.md"
  echo "=== $b -> $out"
  python3 .boss/builder.py ".boss/briefs/$b.full.md" --only "$out" \
    --primary-model explabs/openai/gpt-6-luna:free \
    --fallback-model explabs/deepseek-v4.1-flash:free \
    --fallback2-model opencode/muse-ember-1.1-free \
    --timeout 240 2>&1 | grep -E "WROTE|STATS|FALLBACK|FAILED"
done
