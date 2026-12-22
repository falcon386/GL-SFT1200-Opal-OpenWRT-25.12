# Credits

This project uses open-source code from these projects and authors.
We keep the full upstream Git history.

## Base System
- **OpenWrt Project** — OpenWrt `25.12-SNAPSHOT` and Linux `6.12.112`.
  - Site: https://openwrt.org/
  - Source: https://github.com/openwrt/openwrt
  - License: `GPL-2.0-only` (see `LICENSES/` and package Makefiles).

## GL-SFT1200 OpenWrt 25.12 Port
- **`kjansik`** (`kjansik@gmail.com`) — Maintainer of [`kjansik/openwrt-for-sft1200`](https://codeberg.org/kjansik/openwrt-for-sft1200).
  - Upstream base for this repo.
  - Added `sf_smac` STA chanctx fixes and `wifi-scripts` reuse fixes.
- **`alex`** (`todadzealexi19@proton.me`) — Built the main GL-SFT1200 OpenWrt 25.12 port.
  - Added board DTS, image rules, GDMA, SPI-NAND DMA, and LED support.
  - Ported the `sf_smac` Wi-Fi driver to Linux `6.12.112`.
  - Added `gsw1xx-8021q` DSA tagging and hardware NAT offload (`dwmac-sf19a2890-hnat.c`, `GPL-2.0-only`).
  - Added `stmmac` FCS and checksum fixes.
- **`m.nakahara`** (`m.nakahara@ishida-tec.co.jp`) — Added PR #2 to detect the GSW150 switch chip on newer units.

## Upstream OpenWrt Contributors
- OpenWrt Siflower (`target/linux/siflower`) and `mxl-gsw1xx` DSA authors, including Daniel Golle (`dangowrt`) and Chuanhong Guo. See Git history and patch files for full names.

## Bundled Packages & Theme
- **Jerrykuku** — [`luci-theme-argon`](https://github.com/jerrykuku/luci-theme-argon) `v2.4.8` (Apache-2.0 / MIT). Included as the default LuCI theme.
- **Dirk Brenken** — `travelmate` (`GPL-3.0-or-later`) and `luci-app-travelmate` (`Apache-2.0`). Included for travel Wi-Fi uplink management.
- **Stan Grishin** (`stangri`) — `https-dns-proxy`, `luci-app-https-dns-proxy`, `adblock-fast`, and `luci-app-adblock-fast` (`GPL-3.0-or-later` / `Apache-2.0`). Included for encrypted DNS and light ad blocking.

## Vendor Code, Blobs, and Reference
- **Siflower** — [`Siflower/1806_SDK`](https://github.com/Siflower/1806_SDK). Original source for `sf_smac` and the `sf1688_*_fmac.bin` / RF binary blobs. Upstream notes these blobs have no explicit FOSS license file. We keep them unchanged.
- **GL.iNet** — GL-SFT1200 hardware and stock firmware (`4.8.3` / `4.8.5`). Used only as a read-only reference for flash layout and `read-only` partition flags.

## Changes in This Repo
- Kept Wi-Fi off on first boot (`99_gl-sft1200-wifi`).
- Added safe first-boot rules (`99_gl-sft1200-security`).
- Set `u-boot`, `u-boot-env`, and `factory` partitions to `read-only` in DTS.
- Added `configs/sft1200-minimal-wg.config` and `scripts/build-sft1200.sh`.
  - `SFSMAC_DBGINFO_ALLOCS` is off to save memory.
  - `SFUMAC_WIFI_ATE_TOOLS` stays on because `siwifi_tx.c` needs `ate_env`.
- Set default LAN IP to `192.168.8.1` when still at stock `192.168.1.1`.
- Added generic side-switch WireGuard toggle (`vpn-switch-apply`, `BTN_0`, `vpn-switch` init).
- Blocked 2.4 GHz VHT in `sf_smac` (`siwifi_mpw0.c`, `siwifi_main.c`, `siwifi_msg_tx.c`, `siwifi_msg_rx.c`) to stop LMAC `mode (4)` TX drops.
- Bundled `luci-theme-argon` `v2.4.8` as the default LuCI theme.
- Added iPhone USB tethering (`kmod-usb-net-ipheth`, `usbmuxd`, `libimobiledevice-utils`, backup `iphone` interface at metric `30`).
- Patched `ipheth` to fix the TX URB race, recover RX errors, and make NCM optional (`913-net-usb-ipheth-recover-rx-errors-and-add-ncm-param.patch`).
- Added UDP conntrack timeout tuning (`20-gl-sft1200-conntrack.conf`) and local DNS `notrack` (`20-dns-notrack.nft`).
- Added `travelmate` + `luci-app-travelmate` with safe `radio0` / `wwan` defaults.
- Added Android / USB Ethernet backup (`kmod-usb-net-rndis`, `kmod-usb-net-cdc-ether`, `usbwan` interface at metric `30`).
- Added `https-dns-proxy` (IPv4 DoH default) and light `adblock-fast` (two small lists enabled, no duplicate DNS redirect).
- Rewrote `README.md` and `CREDITS.md` in short, plain English.
