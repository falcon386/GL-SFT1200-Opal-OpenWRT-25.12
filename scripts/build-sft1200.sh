#!/usr/bin/env bash
set -euo pipefail

# Build OpenWrt 25.12 image for GL-SFT1200 (Opal).
JOBS="${JOBS:-$(nproc)}"
CONFIG_SEED="${CONFIG_SEED:-configs/sft1200-minimal-wg.config}"

if [ ! -f "$CONFIG_SEED" ]; then
    echo "Error: config file not found: $CONFIG_SEED" >&2
    exit 1
fi

# Update and install feeds.
./scripts/feeds update -a
./scripts/feeds install -a

# Load config, download source files, and build images.
cp "$CONFIG_SEED" .config
make defconfig
make download -j"$JOBS"
make -j"$JOBS"

# Show output files.
ls -lh bin/targets/siflower/sf19a2890/
