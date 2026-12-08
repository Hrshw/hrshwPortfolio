---
title: "RTL8852BE 2.4 GHz Wi-Fi & Bluetooth Coexistence on Linux (rtw89)"
date: "2026-12-08"
summary: "Why Realtek RTL8852BE laptops throttle 2.4 GHz Wi-Fi when Bluetooth A2DP and HID run together on Linux — dissecting rtw89's coex.c, btc_info, and a DKMS patch with live sysfs tuning."
slug: "rtl8852be-2ghz-wifi-bluetooth-coexistence-rtw89"
tags: ["Linux", "Kernel", "rtw89", "Networking", "Bluetooth", "Wi-Fi"]
project: "rtl8852be-bt-coex-fix"
---

If you run Linux on a laptop equipped with a Realtek RTL8852BE Wi-Fi/Bluetooth combo card — common in Lenovo LOQ, Lenovo IdeaPad, HP Victus, and Asus TUF models — you have probably seen this failure mode firsthand. On a 2.4 GHz Wi-Fi network, everything feels fine until you connect Bluetooth A2DP audio alongside a Bluetooth HID or BLE peripheral (such as a wireless mouse or keyboard). Suddenly, 2.4 GHz Wi-Fi throughput collapses, uploads crawl, and ping latency spikes sharply — even when the exact same laptop and wireless network behave smoothly on Windows.

Because both radios share a single 2.4 GHz antenna path on these cards, coexistence is not optional; it is actively orchestrated by the Linux `rtw89` driver and Wi-Fi firmware. When the coexistence state machine picks an overly defensive policy, Wi-Fi ends up spending too much time paused or clamped instead of transmitting.

I traced the behavior through `rtw89`'s debugfs coexistence telemetry (`btc_info`) and `coex.c`, then built a DKMS-packaged patch on top of `morrownr/rtw89` that exposes live-tunable coexistence parameters via sysfs. The full patch file, helper scripts, and `modprobe.d` configurations live in the companion repository: **[`Hrshw/rtl8852be-bt-coex-fix`](https://github.com/Hrshw/rtl8852be-bt-coex-fix)**.

---

## Why Shared-Antenna 2.4 GHz Coexistence Breaks Down

Wi-Fi (2.4 GHz ISM band) and Bluetooth operate in the same slice of spectrum. On combo cards like the RTL8852BE with a shared 2.4 GHz antenna, the driver cannot let both radios transmit simultaneously without trampling each other's packets. Instead, `rtw89` coordinates hardware Packet Traffic Arbitration (PTA) and firmware Time-Division Multiple Access (TDMA) slots:

```text
                    ┌──────────────────────────────┐
                    │   Shared 2.4 GHz Antenna     │
                    └──────────────┬───────────────┘
                                   │
                       Time-sliced RF airtime
                    ┌──────────────┴───────────────┐
                    ▼                              ▼
         ┌────────────────────┐         ┌────────────────────┐
         │  Wi-Fi (W1 slot)   │         │ Bluetooth (B1 slot)│
         │  TX time & retries │         │  A2DP + HID / BLE  │
         └─────────┬──────────┘         └─────────┬──────────┘
                   │                              │
                   └──────────────┬───────────────┘
                                  ▼
                  ┌───────────────────────────────┐
                  │  rtw89 coex.c state machine   │
                  │  • _action_bt_a2dp_hid()      │
                  │  • _set_wl_tx_limit()         │
                  └───────────────┬───────────────┘
                                  ▼
                  ┌───────────────────────────────┐
                  │  Debugfs / Live Tuning        │
                  │  • btc_info (telemetry)       │
                  │  • /sys/module/rtw89_core_git │
                  └───────────────────────────────┘
```

When only Bluetooth A2DP or only a single HID device is connected, the coexistence profile can remain relatively light. The problem appears specifically when **A2DP audio and HID/BLE coexist at the same time** on a 2.4 GHz Wi-Fi link.

---

## Root Causes Observed via `btc_info` and `coex.c`

Inspecting `rtw89`'s coexistence debug output (`btc_info`) while streaming Bluetooth A2DP audio with a Bluetooth HID/BLE device connected surfaces two distinct decisions inside `coex.c` that compound each other.

```bash
# Inspect live rtw89 Bluetooth coexistence state (requires root)
sudo cat /sys/kernel/debug/ieee80211/phy*/rtw89/btc_info
```

### 1. `_action_bt_a2dp_hid()` Selects `BTC_CXP_PAUTO_TDW1B1` with Heavy Flow Control

When both A2DP and HID are active, `_action_bt_a2dp_hid()` selects the **`BTC_CXP_PAUTO_TDW1B1`** policy with **`W1 = 20 ms`** (Wi-Fi slot) and **`B1 = 250 ms`** (Bluetooth slot cap).

The critical detail is the **`PAUTO`** prefix: it enables **`rx_flow_ctrl`** and **`txflctrl`**. To prevent the access point from transmitting frames while the shared antenna is handed to Bluetooth, the firmware/driver injects frequent Wi-Fi **`NULL` power-save frames** (`PS-NULL`) to tell the AP to buffer downlink traffic, then wakes back up for the next short `W1` window.

In practice, combining a short `20 ms` Wi-Fi slot with aggressive `PS-NULL` flow-control churn wrecks interactive 2.4 GHz performance:

- **Upload throughput degrades** because Wi-Fi barely gets enough contiguous airtime per cycle before signaling power-save again.
- **Ping stability suffers** as AP-side buffering and repeated sleep/wake transitions introduce irregular round-trip spikes.

### 2. `_set_wl_tx_limit()` Clamps Wi-Fi Bursts on `hid->pair_cnt > 1`

The second bottleneck sits in `_set_wl_tx_limit()`. When the Bluetooth stack reports multiple HID or paired entries, the driver hits the **`hid->pair_cnt > 1`** branch and clamps Wi-Fi transmit bursts down to conservative limits:

- **`BTC_MAX_TX_TIME_L2`** — caps how long a Wi-Fi transmit burst is allowed to occupy the medium.
- **`BTC_MAX_TX_RETRY_L1`** — caps how many hardware retries a frame gets before dropping.

Once `_set_wl_tx_limit()` clamps both TX time and retry count, every uplink burst is tightly throttled on top of an already squeezed `20 ms` `W1` window. Even if only one HID/BLE peripheral is actively sending input alongside A2DP audio, multiple reported paired entries are enough to keep Wi-Fi stuck behind those tighter limits.

---

## DKMS Patch & Live Parameter Tuning (`morrownr/rtw89`)

Recompiling a kernel module every time you want to test a different TDMA policy or slot width is slow and makes A/B testing painful. Instead, the companion repository **[`Hrshw/rtl8852be-bt-coex-fix`](https://github.com/Hrshw/rtl8852be-bt-coex-fix)** patches `coex.c` on top of `morrownr/rtw89` and builds it via DKMS so the coexistence knobs are exposed as live-tunable module parameters under `/sys/module/rtw89_core_git/parameters/`.

### Exposed Module Parameters

| Parameter | Controls | Notes & Range |
| :--- | :--- | :--- |
| `btc_a2dp_policy` | Coexistence policy for A2DP + HID | `0` = `PAUTO_TDW1B1` (default), `1` = `AUTO_TDW1B1`, `2`–`6` = hardware PTA / alternate policies |
| `btc_a2dp_hid_w1` | Wi-Fi `W1` TDMA slot duration (ms) | Increasing from `20` to `40` gives Wi-Fi a healthier active window per cycle |
| `btc_a2dp_hid_b1` | Bluetooth `B1` TDMA slot cap (ms) | Keeping `250` prevents late A2DP packets (`a2dp_late`) and audio stutters |
| `btc_tx_limit_us` | Wi-Fi TX burst time limit (µs) under HID | Overrides the tight `BTC_MAX_TX_TIME_L2` clamp when `hid->pair_cnt > 1` |
| `btc_tx_retry_max` | Wi-Fi TX retry cap under HID | Overrides the low `BTC_MAX_TX_RETRY_L1` cap to curb premature drops |

### Tested Baseline Configuration

This patch and parameter set were validated on **Pop!_OS 26.04 (Linux 7.2.15)** running firmware **`rtw8852b_fw-2.bin` (`0.29.29.18`)** with **Coex `9.24.2`**.

Across policy tests, **`AUTO_TDW1B1` (`btc_a2dp_policy=1`)** paired with the following values delivered the cleanest balance between smooth A2DP audio and responsive 2.4 GHz Wi-Fi throughput and ping:

```ini
# /etc/modprobe.d/rtw89-coex.conf (reference configuration in companion repo)
options rtw89_core_git btc_a2dp_policy=1 btc_a2dp_hid_w1=40 btc_a2dp_hid_b1=250 btc_tx_limit_us=1500 btc_tx_retry_max=12
```

Why this middle ground outperforms both extremes:

1. **Better than `PAUTO_TDW1B1` (`btc_a2dp_policy=0`):** Switching to `AUTO_TDW1B1` eliminates the constant `rx_flow_ctrl` / `txflctrl` `PS-NULL` churn against the access point while keeping structured TDMA coexistence active.
2. **Better than disabling TDMA (`OFF_BWB0`):** Turning TDMA off completely removes time-sliced coordination on the shared 2.4 GHz antenna, letting Wi-Fi and Bluetooth collide directly and destabilize A2DP playback or Wi-Fi retries.
3. **Why `B1=250` still matters:** Raising `W1` from `20 ms` to `40 ms` gives Wi-Fi room to breathe, while keeping `btc_a2dp_hid_b1=250` gives Bluetooth enough ceiling to avoid late A2DP packets (`a2dp_late`).
4. **Lifting the HID TX clamp safely:** Setting `btc_tx_limit_us=1500` and `btc_tx_retry_max=12` loosens `_set_wl_tx_limit()` enough to recover uplink responsiveness without letting long Wi-Fi bursts starve HID input.

### Live Tuning Without Reloading the Driver

Because the parameters are exposed under `/sys/module/rtw89_core_git/parameters/`, you can adjust values live while watching `btc_info`, audio continuity, and ping behavior — no reboot required between experiments:

```bash
# Inspect current live parameter values
head /sys/module/rtw89_core_git/parameters/btc_*

# Example: apply the tested AUTO_TDW1B1 baseline live
echo 1    | sudo tee /sys/module/rtw89_core_git/parameters/btc_a2dp_policy
echo 40   | sudo tee /sys/module/rtw89_core_git/parameters/btc_a2dp_hid_w1
echo 250  | sudo tee /sys/module/rtw89_core_git/parameters/btc_a2dp_hid_b1
echo 1500 | sudo tee /sys/module/rtw89_core_git/parameters/btc_tx_limit_us
echo 12   | sudo tee /sys/module/rtw89_core_git/parameters/btc_tx_retry_max
```

Once a set of values behaves well on your specific access point and Bluetooth headset/peripherals, persist them in `/etc/modprobe.d/` using the configuration provided in **[`Hrshw/rtl8852be-bt-coex-fix`](https://github.com/Hrshw/rtl8852be-bt-coex-fix)** so they apply automatically at boot.

---

## Trade-Offs and RF Reality Checks

No driver patch can turn a single shared 2.4 GHz antenna into two independent radios. Even with `AUTO_TDW1B1` tuned cleanly, 2.4 GHz Wi-Fi + Bluetooth A2DP + HID remains a time-division compromise:

- **Use 5 GHz Wi-Fi whenever available.** Moving Wi-Fi to the 5 GHz band removes 2.4 GHz radio contention with Bluetooth altogether and will always beat any 2.4 GHz TDMA schedule.
- **Prefer a clean 20 MHz channel (1, 6, or 11) on 2.4 GHz.** Using 20 MHz channel width on a non-overlapping channel (`1`, `6`, or `11`) minimizes adjacent-channel overlap and leaves more clean 2.4 GHz spectrum for Bluetooth Adaptive Frequency Hopping (AFH) to steer around Wi-Fi traffic.
- **Expect per-environment tuning.** Access point power-save handling, local 2.4 GHz congestion, and the codec/bitrate of your A2DP headset all affect the sweet spot. If you see `a2dp_late` rising in `btc_info`, keep `btc_a2dp_hid_b1=250` and dial `btc_a2dp_hid_w1` down slightly; if Wi-Fi upload latency still spikes, check whether an alternate `btc_a2dp_policy` (`2`–`6`) suits your AP better.
- **DKMS maintenance across kernel updates.** Out-of-tree DKMS drivers rebuild automatically on kernel upgrades when headers are installed, but major upstream kernel API changes can occasionally require pulling an updated `morrownr/rtw89` base.

---

## Rollback Instructions

If you want to revert completely to your distribution's stock in-kernel `rtw89` driver at any point, the rollback is straightforward:

```bash
# 1. Remove the custom modprobe.d options file
sudo rm -f /etc/modprobe.d/rtw89-coex.conf

# 2. Check the exact installed DKMS module name and version
dkms status

# 3. Remove the patched DKMS module (replace <module>/<version> with the output from dkms status)
sudo dkms remove <module>/<version> --all

# 4. Refresh initramfs so the stock kernel rtw89 module loads on next boot
sudo update-initramfs -u

# 5. Reboot to load the unmodified distribution kernel module
sudo reboot
```

After rebooting, confirm you are back on the stock kernel module by checking `lsmod | grep rtw89` (the `_git` module suffix will no longer be present) and verifying `btc_info` under `/sys/kernel/debug/ieee80211/`.

---

## Source Code, Patch & Configs

Everything needed to reproduce this teardown — the `coex.c` patch against `morrownr/rtw89`, DKMS installation notes, and ready-to-use `modprobe.d` configurations — is open source on GitHub:

- **Companion repository:** **[`github.com/Hrshw/rtl8852be-bt-coex-fix`](https://github.com/Hrshw/rtl8852be-bt-coex-fix)**

If you test this on another RTL8852BE laptop or kernel/firmware combination and find useful `btc_info` captures or parameter adjustments, open an issue or pull request on **[`Hrshw/rtl8852be-bt-coex-fix`](https://github.com/Hrshw/rtl8852be-bt-coex-fix)**, or reach out via **[/contact](/contact)**. You can also browse more engineering write-ups in **[/insights](/insights)**.
