# Boot persistence for jh-photo

By default, PM2 will *not* restart `jh-photo` after a server reboot — its process
list lives in memory. There are two ways to make it survive reboots; pick one.

## Option A — Manual restart after reboot (current setup)

Just run `scripts/start.sh` after the server comes back up.

```bash
bash ~/jh-photo/scripts/start.sh
```

The script sources nvm, ensures PM2 is loaded, and starts (or restarts) the app
from `ecosystem.config.cjs`. It is idempotent — safe to run any time.

This is what you have right now. No sudo, no systemd, just one command when
needed. If the server reboots and you forget to run it, the site stays down
until you do.

## Option B — Auto-restart via systemd (recommended long-term)

PM2 ships a generator for a systemd unit that resurrects the saved PM2 list
on boot. One-time setup; survives every future reboot.

Run on the server:

```bash
sudo env PATH=$PATH:/home/eatmyvenom/.nvm/versions/node/v24.15.0/bin \
  /home/eatmyvenom/.nvm/versions/node/v24.15.0/lib/node_modules/pm2/bin/pm2 \
  startup systemd -u eatmyvenom --hp /home/eatmyvenom
```

What this does:

1. Generates a systemd unit at `/etc/systemd/system/pm2-eatmyvenom.service`
2. Enables the unit so it runs on boot (`systemctl enable pm2-eatmyvenom`)
3. The unit runs `pm2 resurrect` for user `eatmyvenom`, which reads the saved
   list at `~/.pm2/dump.pm2` and re-spawns whatever was running

After running it, save the current process list so it sticks:

```bash
pm2 save
```

The next time the server reboots, `jh-photo` will come back up automatically.

### Verifying systemd persistence

```bash
systemctl status pm2-eatmyvenom    # should be 'active (running)'
systemctl is-enabled pm2-eatmyvenom # should be 'enabled'
```

To test without a real reboot, simulate one:

```bash
pm2 kill                # stops PM2 daemon
sudo systemctl restart pm2-eatmyvenom
pm2 list                # jh-photo should be back online
```

### Removing systemd persistence

If you ever want to back out:

```bash
sudo systemctl disable pm2-eatmyvenom
sudo systemctl stop pm2-eatmyvenom
sudo rm /etc/systemd/system/pm2-eatmyvenom.service
sudo systemctl daemon-reload
```

After that you're back to Option A.

## Option C — `crontab @reboot` (lightweight middle ground)

If you don't want systemd but do want auto-start, drop a `@reboot` line in
your user crontab:

```bash
crontab -e
```

Add:

```cron
@reboot /bin/bash $HOME/jh-photo/scripts/start.sh > $HOME/jh-photo/logs/boot.log 2>&1
```

This runs the start script as your user on every boot. Simpler than systemd,
but harder to debug — output only lands in `logs/boot.log`.

## Which to pick

| Situation | Pick |
|-----------|------|
| You'll deploy and don't care about reboots | A (current) |
| Server reboots regularly and the site needs to come back automatically | B |
| You hate systemd but want auto-start | C |

For an assignment that gets graded once on a known day, A is fine — just keep
the laptop awake to run `start.sh` if the server hiccups.
