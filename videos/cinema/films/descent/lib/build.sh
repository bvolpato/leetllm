#!/bin/sh
# Make lib/night.wasm.ts from lib/night.c. It needs uv, which brings the Zig compiler.
set -e
cd "$(dirname "$0")"
out="${TMPDIR:-/tmp}/night-$$.wasm"
uv run -q --with ziglang python -m ziglang cc -target wasm32-freestanding -mcpu=generic+simd128+bulk_memory+nontrapping_fptoint+sign_ext -O3 -ffast-math -fno-builtin-memset -fno-builtin-memcpy -nostdlib -Wall -Wno-unused-function -Wno-misleading-indentation -s -Wl,--no-entry -Wl,--export-memory -Wl,-z,stack-size=1048576 -Wl,--initial-memory=33554432 -Wl,--max-memory=2147483648 -o "$out" night.c
{ printf '// Made by build.sh from night.c.\nexport const WASM = '"'"; base64 < "$out" | tr -d '\n'; printf "'\n"; } > night.wasm.ts
ls -l "$out" night.wasm.ts
rm "$out"
