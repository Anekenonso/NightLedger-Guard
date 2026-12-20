#!/bin/bash
export HOME=/tmp/nl-home
mkdir -p "$HOME"
chmod 700 "$HOME"
mkdir -p "$HOME/.tirion/config" /tmp/tirion-bin
if [ ! -x /tmp/tirion-bin/tirion ]; then
curl -fsSL https://github.com/tirioncode/tirion/releases/latest/download/tirion-x86_64-unknown-linux-musl.tar.gz -o /tmp/tirion.tar.gz && tar --no-same-owner -xzf /tmp/tirion.tar.gz -C /tmp/tirion-bin tirion && rm -f /tmp/tirion.tar.gz || true
find /tmp/tirion-bin -name tirion -type f -exec chmod +x {} \; -exec cp {} /tmp/tirion-bin/tirion \; 2>/dev/null || true
fi
cat > "$HOME/.tirion/config/user-settings.toml" <<'TOML'
[provider_profiles.groq]
service = "groq"
default_build_base_model = "meta-llama/llama-3.3-70b-versatile"
default_utility_base_model = "meta-llama/llama-3.3-70b-versatile"
[roles]
build = "profile:groq/meta-llama/llama-3.3-70b-versatile"
utility = "profile:groq/meta-llama/llama-3.3-70b-versatile"
TOML
export TIRION_BIN=/tmp/tirion-bin/tirion
printf %s "$GROQ_API_KEY" | /tmp/tirion-bin/tirion auth set groq >/dev/null 2>&1 || true
export OMEGA_BACKEND=groq OMEGA_MODEL=meta-llama/llama-3.3-70b-versatile
exec node src/runner/main.js
