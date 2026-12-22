# GL-SFT1200 (Opal) — Minimal OpenWrt 25.12

Minimal OpenWrt `25.12` (Linux `6.12.112`) firmware for the **GL.iNet GL-SFT1200 (Opal)**.
It includes Wi-Fi, a WireGuard client, safe defaults, and easy restore to stock firmware.

> This is not official OpenWrt. It builds on [`kjansik/openwrt-for-sft1200`](https://codeberg.org/kjansik/openwrt-for-sft1200). See [CREDITS.md](CREDITS.md).

## Hardware
- **CPU:** SiFlower SF19A2890 (`mipsel`, 128 MiB RAM)
- **Flash:** 128 MiB SPI-NAND (UBI rootfs)
- **Switch:** MaxLinear GSW140 or GSW150 (DSA, auto-detect)
- **HW-NAT:** GMAC offload for IPv4 TCP/UDP and PPPoE TCP
- **Wi-Fi:** 2.4 GHz and 5 GHz (`kmod-sf_smac`, `wpad-basic-mbedtls`)
- **Other:** USB 2.0, blue/white LEDs, reset button, side switch

## What Is Included
- `luci` + `luci-ssl` (HTTPS web UI) + `luci-theme-argon` (default theme) + `luci-app-firewall`
- `kmod-wireguard`, `wireguard-tools`, `luci-proto-wireguard`
- `ca-bundle`
- `kmod-dsa-mxl-gsw1xx`, `kmod-phy-sf19a2890-usb`, `kmod-usb-dwc2`, `kmod-sf_smac`, `wpad-basic-mbedtls`, `iw`
- `kmod-usb-net-ipheth`, `usbmuxd`, `libimobiledevice-utils` (iPhone USB tethering backup WAN)
- `kmod-usb-net-rndis`, `kmod-usb-net-cdc-ether` (Android USB tethering and USB Ethernet backup WAN)
- `travelmate` + `luci-app-travelmate` (saved travel Wi-Fi uplinks and captive portal detection)
- `https-dns-proxy` + `luci-app-https-dns-proxy` (DNS-over-HTTPS encrypted DNS)
- `adblock-fast` + `luci-app-adblock-fast` (light ad and tracker blocking)
- No heavy apps (Samba, extra themes, extra languages, or Wi-Fi debug memory tracking).

## Safe Defaults
- Wi-Fi starts **off** until you set a WPA2 or WPA3 password.
- SSH accepts connections on **LAN only**.
- Web UI forces **HTTPS** and blocks non-LAN requests.
- Firewall turns on SYN flood protection and drops invalid packets.
- Firewall sets WAN input to `REJECT` and WAN forward to `DROP`.
- Local LAN-to-router UDP DNS skips conntrack (`20-dns-notrack.nft`).
- `u-boot`, `u-boot-env`, and `factory` partitions are **read-only** in DTS.
- Default LAN IP is `192.168.8.1` (avoids clashes with `192.168.1.x` Wi-Fi networks).
- Side switch toggles WireGuard `wg0` with a kill-switch and blue/white LED status.
- No personal keys or passwords are in this repo.

## Build
> Note: This process is generally safe, but you use it at your own risk. The author takes no responsibility for any damage or bricked devices.

Use Linux (Ubuntu 24.04 recommended, case-sensitive disk, 30 GiB free space).

```bash
git clone https://github.com/falcon386/GL-SFT1200-Opal-OpenWRT-25.12.git
cd GL-SFT1200-Opal-OpenWRT-25.12
./scripts/build-sft1200.sh
```

Output files are in `bin/targets/siflower/sf19a2890/`:
- `openwrt-siflower-sf19a2890-glinet_gl-sft1200-squashfs-factory.img` — flash from stock or U-Boot recovery.
- `openwrt-siflower-sf19a2890-glinet_gl-sft1200-squashfs-sysupgrade.tar` — upgrade from OpenWrt.

## Back Up Before First Flash
Run these commands while on stock GL.iNet firmware with SSH on. Keep the files safe. Do not commit them to Git.

```bash
ssh root@192.168.8.1 "cat /dev/mtd0" > mtd0_spl-loader.bin
ssh root@192.168.8.1 "cat /dev/mtd1" > mtd1_u-boot.bin
ssh root@192.168.8.1 "cat /dev/mtd2" > mtd2_u-boot-env.bin
ssh root@192.168.8.1 "cat /dev/mtd3" > mtd3_factory.bin
ssh root@192.168.8.1 "cat /dev/mtd7" > mtd7_log.bin
sha256sum mtd*.bin > SHA256SUMS
```

## Flash OpenWrt (U-Boot Recovery)
1. Turn off the router. Connect your computer to a **LAN** port.
2. Set your computer IP to `192.168.1.2` with mask `255.255.255.0`.
3. Hold the **Reset** button. Turn on the router.
4. Wait 5–6 seconds until the LED blinks fast. Release **Reset**.
5. Open `http://192.168.1.1/` in a browser.
6. Upload `openwrt-siflower-sf19a2890-glinet_gl-sft1200-squashfs-factory.img`.
7. Wait 3 minutes for the router to restart.
8. Set your computer back to DHCP.
9. Open `https://192.168.8.1/` and accept the local certificate.
   *(Note: U-Boot recovery still uses `http://192.168.1.1/`.)*

## Restore Stock GL.iNet Firmware
1. Follow steps 1–5 in **Flash OpenWrt (U-Boot Recovery)**.
2. Upload an official GL.iNet SFT1200 `.img` file.
3. Wait 3 minutes for the router to restart.
4. Set your computer back to DHCP. Open `http://192.168.8.1/`.

## Side Switch (WireGuard VPN Toggle)
- **ON (active-low side):** Starts `wg0`, turns on the kill-switch (`lan -> wg` only), and turns the **blue LED** on.
- **OFF:** Stops `wg0`, enables direct internet (`lan -> wan`), and turns the **white LED** on.
- If `wg0` is not set up yet, the switch stays safely in direct mode.

## USB Backup WAN (iPhone, Android, or USB Ethernet)
1. **iPhone:** Turn on **Personal Hotspot**, plug in via USB, and tap **Trust**. It uses `iphone` (`eth1`, metric `30`).
2. **Android / USB Ethernet:** Turn on **USB tethering** (Android) or plug in a USB-to-Ethernet adapter. It uses `usbwan` (`usb0`, metric `30`).
3. Both interfaces get DHCP automatically, take over when `wan` / `wwan` is down, and work with the WireGuard side switch.

## First-Boot Setup
1. Set a root password under **System → Administration**.
2. Add your SSH public key under **System → Administration → SSH-Keys**.
3. Open **Network → Wireless**. Set your country code, pick WPA2 or WPA3, set a strong password, and enable each radio.
4. Open **Network → Interfaces**. Add a **WireGuard VPN** interface, import your config, and assign it to a `wg` firewall zone with masquerading on.

## License
OpenWrt is licensed under `GPL-2.0-only`. See [CREDITS.md](CREDITS.md) and [LICENSES/](LICENSES/).
