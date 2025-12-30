// Configuração PM2 para produção
module.exports = {
  apps: [{
    name: 'azure-vm-discord-bot',
    script: 'src/index.js',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'development'
    },
    env_production: {
      NODE_ENV: 'production'
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true,
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,
    cron_restart: '0 2 * * *', // Reiniciar às 2h da manhã todo dia
    min_uptime: '10s',
    max_restarts: 10
  }]
};