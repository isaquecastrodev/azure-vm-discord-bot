// Health check para monitoramento
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.HEALTH_PORT || 3000;

// Verificar se o bot está funcionando
function checkBotHealth() {
    try {
        // Verificar se o arquivo de log foi atualizado recentemente (últimos 5 minutos)
        const logPath = path.join(__dirname, 'logs', 'combined.log');
        
        if (fs.existsSync(logPath)) {
            const stats = fs.statSync(logPath);
            const lastModified = stats.mtime;
            const now = new Date();
            const diffMinutes = (now - lastModified) / (1000 * 60);
            
            return {
                status: 'healthy',
                uptime: process.uptime(),
                memory: process.memoryUsage(),
                lastLogUpdate: diffMinutes < 60 ? 'recent' : 'old',
                timestamp: new Date().toISOString()
            };
        }
        
        return {
            status: 'warning',
            message: 'Log file not found',
            uptime: process.uptime(),
            memory: process.memoryUsage(),
            timestamp: new Date().toISOString()
        };
        
    } catch (error) {
        return {
            status: 'error',
            message: error.message,
            timestamp: new Date().toISOString()
        };
    }
}

// Servidor HTTP para health check
const server = http.createServer((req, res) => {
    if (req.url === '/health') {
        const health = checkBotHealth();
        
        res.writeHead(health.status === 'healthy' ? 200 : 500, {
            'Content-Type': 'application/json'
        });
        
        res.end(JSON.stringify(health, null, 2));
    } else {
        res.writeHead(404);
        res.end('Not Found');
    }
});

// Iniciar servidor apenas se não estiver em modo de desenvolvimento
if (process.env.NODE_ENV === 'production') {
    server.listen(PORT, () => {
        console.log(`🏥 Health check server running on port ${PORT}`);
    });
}

module.exports = { checkBotHealth };