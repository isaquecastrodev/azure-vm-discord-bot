const fs = require('fs');
const path = require('path');

class Logger {
    constructor() {
        this.logsDir = path.join(__dirname, '..', 'logs');
        this.ensureLogsDir();
    }

    ensureLogsDir() {
        if (!fs.existsSync(this.logsDir)) {
            fs.mkdirSync(this.logsDir, { recursive: true });
        }
    }

    formatMessage(level, message, data = null) {
        const timestamp = new Date().toISOString();
        const logEntry = {
            timestamp,
            level,
            message,
            data
        };
        return JSON.stringify(logEntry) + '\n';
    }

    writeLog(filename, content) {
        const logPath = path.join(this.logsDir, filename);
        fs.appendFileSync(logPath, content);
    }

    info(message, data = null) {
        const logContent = this.formatMessage('INFO', message, data);
        console.log(`ℹ️ ${message}`, data || '');
        this.writeLog('info.log', logContent);
        this.writeLog('combined.log', logContent);
    }

    error(message, error = null) {
        const errorData = error ? {
            message: error.message,
            stack: error.stack,
            name: error.name
        } : null;
        
        const logContent = this.formatMessage('ERROR', message, errorData);
        console.error(`❌ ${message}`, error || '');
        this.writeLog('error.log', logContent);
        this.writeLog('combined.log', logContent);
    }

    warn(message, data = null) {
        const logContent = this.formatMessage('WARN', message, data);
        console.warn(`⚠️ ${message}`, data || '');
        this.writeLog('warn.log', logContent);
        this.writeLog('combined.log', logContent);
    }

    success(message, data = null) {
        const logContent = this.formatMessage('SUCCESS', message, data);
        console.log(`✅ ${message}`, data || '');
        this.writeLog('success.log', logContent);
        this.writeLog('combined.log', logContent);
    }

    vmCreated(vmData) {
        this.info('VM criada com sucesso', {
            vmName: vmData.vmName,
            userId: vmData.userId,
            vmSpecs: vmData.vmSpecs,
            duration: vmData.duration,
            publicIP: vmData.publicIP
        });
    }

    vmDeleted(vmName, reason = 'manual') {
        this.info('VM deletada', {
            vmName,
            reason
        });
    }

    botStarted() {
        this.success('Bot iniciado com sucesso', {
            timestamp: new Date().toISOString(),
            nodeVersion: process.version,
            platform: process.platform
        });
    }

    commandUsed(command, userId, args = []) {
        this.info('Comando usado', {
            command,
            userId,
            args,
            timestamp: new Date().toISOString()
        });
    }
}

module.exports = new Logger();