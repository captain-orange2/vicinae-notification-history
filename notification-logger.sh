#!/usr/bin/env bash
# Logs every desktop notification (freedesktop Notify + GNOME's org.gtk.Notifications) as JSON lines.
# $XDG_RUNTIME_DIR is a tmpfs cleared on logout/reboot, so the log covers the current login.
set -euo pipefail
out="${XDG_RUNTIME_DIR:?}/notification-history.jsonl"
busctl --user monitor --json=short \
  --match "type='method_call',interface='org.freedesktop.Notifications',member='Notify'" \
  --match "type='method_call',interface='org.gtk.Notifications',member='AddNotification'" |
  jq -c --unbuffered '
    (.["timestamp-realtime"] / 1000 | floor) as $time
    | .payload.data as $d
    | if .member == "Notify" then
        # GNOME re-sends each Notify to itself with an x-shell-sender hint; keep only the original call
        select($d[6]["x-shell-sender"] == null)
        | {time: $time, app: (if $d[0] != "" then $d[0] else ($d[6]["desktop-entry"].data // "") end),
           title: $d[3], body: $d[4]}
      else
        {time: $time, app: $d[0], title: ($d[2].title.data // ""), body: ($d[2].body.data // "")}
      end' >>"$out"
