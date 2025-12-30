const fs = require('fs').promises;
const path = require('path');

class Database {
    constructor() {
        this.dbPath = path.join(__dirname, '..', 'data', 'vms.json');
        this.ensureDataDir();
    }

    async ensureDataDir() {
        const dataDir = path.dirname(this.dbPath);
        try {
            await fs.access(dataDir);
        } catch {
            await fs.mkdir(dataDir, { recursive: true });
        }
    }

    async loadData() {
        try {
            const data = await fs.readFile(this.dbPath, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            // Se o arquivo não existir, retornar array vazio
            return [];
        }
    }

    async saveData(data) {
        await fs.writeFile(this.dbPath, JSON.stringify(data, null, 2));
    }

    async saveVM(vmData) {
        const vms = await this.loadData();
        
        const vmRecord = {
            vmName: vmData.vmName,
            userId: vmData.userId,
            publicIP: vmData.publicIP,
            password: vmData.password,
            username: vmData.username || 'azureuser',
            vmSize: vmData.vmSize,
            vmSpecs: vmData.vmSpecs,
            createdAt: new Date().toISOString(),
            expiresAt: vmData.expiresAt.toISOString(),
            status: vmData.status || 'running'
        };

        vms.push(vmRecord);
        await this.saveData(vms);
        
        console.log(`VM salva no banco: ${vmData.vmName} (${vmData.vmSpecs})`);
        return vmRecord;
    }

    async deleteVM(vmName) {
        const vms = await this.loadData();
        const filteredVMs = vms.filter(vm => vm.vmName !== vmName);
        await this.saveData(filteredVMs);
        
        console.log(`VM removida do banco: ${vmName}`);
    }

    async getVM(vmName) {
        const vms = await this.loadData();
        return vms.find(vm => vm.vmName === vmName);
    }

    async getAllActiveVMs() {
        const vms = await this.loadData();
        const now = new Date();
        
        return vms.filter(vm => {
            const expiresAt = new Date(vm.expiresAt);
            return expiresAt > now;
        });
    }

    async getExpiredVMs() {
        const vms = await this.loadData();
        const now = new Date();
        
        return vms.filter(vm => {
            const expiresAt = new Date(vm.expiresAt);
            return expiresAt <= now;
        });
    }

    async getVMsByUser(userId) {
        const vms = await this.loadData();
        return vms.filter(vm => vm.userId === userId);
    }

    async updateVMStatus(vmName, status) {
        const vms = await this.loadData();
        const vmIndex = vms.findIndex(vm => vm.vmName === vmName);
        
        if (vmIndex !== -1) {
            vms[vmIndex].status = status;
            vms[vmIndex].updatedAt = new Date().toISOString();
            await this.saveData(vms);
            return vms[vmIndex];
        }
        
        return null;
    }

    async getStats() {
        const vms = await this.loadData();
        const now = new Date();
        
        const active = vms.filter(vm => new Date(vm.expiresAt) > now).length;
        const expired = vms.filter(vm => new Date(vm.expiresAt) <= now).length;
        const total = vms.length;
        
        return {
            total,
            active,
            expired
        };
    }
}

module.exports = Database;