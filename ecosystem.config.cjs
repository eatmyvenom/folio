// PM2 ecosystem config for jh-photo (Jacob Hagan Photography portfolio)
//
// Usage on the server:
//   pm2 start ecosystem.config.cjs
//   pm2 save                  # persist to systemd boot
//   pm2 restart jh-photo
//   pm2 logs jh-photo
//
// Logs land in ./logs/ relative to the app directory. Make sure that
// directory exists (the deploy script handles it).

module.exports = {
  apps: [
    {
      name: "jh-photo",
      script: "npm",
      args: "start",            // runs `next start` via package.json
      cwd: ".",                 // run from the app directory PM2 was started in
      instances: 1,             // single instance — Next.js handles its own concurrency
      exec_mode: "fork",        // fork mode (cluster mode is unnecessary for a static-ish portfolio)
      autorestart: true,
      watch: false,             // do NOT watch — deploys restart explicitly
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
        HOSTNAME: "127.0.0.1",  // bind loopback only; nginx fronts us
      },
      // Log files (relative to cwd)
      out_file: "./logs/jh-photo.out.log",
      error_file: "./logs/jh-photo.err.log",
      merge_logs: true,
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      // Graceful shutdown
      kill_timeout: 5000,
    },
  ],
};
