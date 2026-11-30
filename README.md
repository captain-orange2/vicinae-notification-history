# vicinae-notification-history

A Vicinae extension that lists the desktop notifications you received since you logged in, newest first. You can search them, see the full text in a side panel and copy it.

GNOME keeps no record of notifications once they're dismissed. So a small logger (`notification-logger.sh`, run as a systemd user service) watches the session D-Bus and writes each notification to `$XDG_RUNTIME_DIR/notification-history.jsonl`. That folder is cleared on logout and reboot, so the history covers the current login only.

It records both notification APIs:

- `org.freedesktop.Notifications.Notify`, used by browsers, `notify-send` and most apps
- `org.gtk.Notifications.AddNotification`, used by GNOME apps

## Install

Requires a systemd-based desktop (for `busctl` and the user service), `jq`, `node` and `npm`.

From a clone of this repository:

```sh
# install the logger and start it now and at every login
install -Dm755 notification-logger.sh ~/.local/bin/notification-logger
install -Dm644 notification-logger.service ~/.config/systemd/user/notification-logger.service
systemctl --user daemon-reload
systemctl --user enable --now notification-logger.service

# build the extension and install it into Vicinae
npm install && npm run build
```

## Uninstall

```sh
systemctl --user disable --now notification-logger.service
rm ~/.local/bin/notification-logger ~/.config/systemd/user/notification-logger.service
rm -r ~/.local/share/vicinae/extensions/notification-history
```

## Notes

- Only notifications received while the logger is running are recorded.
- A notification that an app updates in place, such as a progress bar, shows up once for each update.

## License

[MIT](LICENSE)
