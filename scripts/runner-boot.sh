#!/bin/bash
export HOME=${HOME:-/tmp}
mkdir -p "$HOME/.tirion/config" /tmp/tirion-bin
if [ ! -x /tmp/tirion-bin/tirion ]; then
curl -fsSL https://raw.githubusercontent.com/tirioncode/tirion/main/install.sh -o /tmp/tirion-install.sh && yes | TIRION_INSTALL_DIR=/tmp/tirion-bin sh /tmp/tirion-install.sh --no-app --no-shell-update || true
fi
cat > "$HOME/.tirion/config/user-settings.toml" <<'TOML'
[provider_profiles.groq]
service = "openai_compatible"
base_url = "https://api.groq.com/openai/v1"
authentication = { primary = { source = { env = "GROQ_API_KEY" } } }
default_build_base_model = "openai/gpt-oss-120b"
default_utility_base_model = "openai/gpt-oss-120b"
[roles]
build = "profile:groq/openai/gpt-oss-120b"
utility = "profile:groq/openai/gpt-oss-120b"
TOML
export TIRION_BIN=/tmp/tirion-bin/tirion
export OMEGA_BACKEND=groq OMEGA_MODEL=openai/gpt-oss-120b
exec node src/runner/main.js
