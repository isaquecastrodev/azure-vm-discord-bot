const { ComputeManagementClient } = require('@azure/arm-compute');
const { NetworkManagementClient } = require('@azure/arm-network');
const { DefaultAzureCredential } = require('@azure/identity');
const Database = require('./database');
const VMSizeManager = require('./vmSizeManager');

class VMManager {
    constructor() {
        this.credential = new DefaultAzureCredential();
        this.computeClient = new ComputeManagementClient(
            this.credential,
            process.env.AZURE_SUBSCRIPTION_ID
        );
        this.networkClient = new NetworkManagementClient(
            this.credential,
            process.env.AZURE_SUBSCRIPTION_ID
        );
        this.database = new Database();
        this.vmSizeManager = new VMSizeManager();
    }

    async createVMCustom(userId, durationHours, customUsername, customPassword) {
        const vmName = `vm-${userId}-${Date.now()}`;
        
        try {
            // Encontrar o melhor tamanho de VM disponível
            const vmConfig = await this.vmSizeManager.findBestAvailableSize();
            console.log(`🚀 Criando VM customizada: ${vmConfig.description}`);

            // Criar IP público
            const publicIPName = `${vmName}-ip`;
            const publicIPParams = {
                location: process.env.AZURE_LOCATION,
                publicIPAllocationMethod: 'Static',
                sku: { name: 'Standard' }
            };

            console.log(`Criando IP público: ${publicIPName}`);
            const publicIPResult = await this.networkClient.publicIPAddresses.beginCreateOrUpdateAndWait(
                process.env.AZURE_RESOURCE_GROUP,
                publicIPName,
                publicIPParams
            );

            // Criar interface de rede
            const nicName = `${vmName}-nic`;
            const nicParams = {
                location: process.env.AZURE_LOCATION,
                ipConfigurations: [{
                    name: 'ipconfig1',
                    publicIPAddress: { id: publicIPResult.id },
                    subnet: {
                        id: `/subscriptions/${process.env.AZURE_SUBSCRIPTION_ID}/resourceGroups/${process.env.AZURE_RESOURCE_GROUP}/providers/Microsoft.Network/virtualNetworks/default-vnet/subnets/default`
                    }
                }]
            };

            console.log(`Criando interface de rede: ${nicName}`);
            const nicResult = await this.networkClient.networkInterfaces.beginCreateOrUpdateAndWait(
                process.env.AZURE_RESOURCE_GROUP,
                nicName,
                nicParams
            );

            // Configurar disco de alta performance
            const osDiskConfig = {
                createOption: 'FromImage',
                managedDisk: {
                    storageAccountType: 'Premium_LRS' // SSD Premium para máxima performance
                },
                diskSizeGB: 256 // Disco maior para melhor performance
            };

            // Criar VM com credenciais personalizadas
            const vmParams = {
                location: process.env.AZURE_LOCATION,
                hardwareProfile: {
                    vmSize: vmConfig.size
                },
                storageProfile: {
                    imageReference: {
                        publisher: process.env.AZURE_VM_IMAGE_PUBLISHER,
                        offer: process.env.AZURE_VM_IMAGE_OFFER,
                        sku: process.env.AZURE_VM_IMAGE_SKU,
                        version: 'latest'
                    },
                    osDisk: osDiskConfig
                },
                osProfile: {
                    computerName: vmName,
                    adminUsername: customUsername,
                    adminPassword: customPassword,
                    windowsConfiguration: {
                        enableAutomaticUpdates: false,
                        provisionVMAgent: true,
                        timeZone: 'E. South America Standard Time'
                    }
                },
                networkProfile: {
                    networkInterfaces: [{
                        id: nicResult.id
                    }]
                },
                priority: 'Regular', // VM dedicada, não spot
                evictionPolicy: undefined
            };

            console.log(`Criando VM customizada: ${vmName} (${vmConfig.size})`);
            const vmResult = await this.computeClient.virtualMachines.beginCreateOrUpdateAndWait(
                process.env.AZURE_RESOURCE_GROUP,
                vmName,
                vmParams
            );

            // Salvar no banco de dados
            const expiresAt = new Date(Date.now() + (durationHours * 60 * 60 * 1000));
            await this.database.saveVM({
                vmName,
                userId,
                publicIP: publicIPResult.ipAddress,
                password: customPassword,
                username: customUsername,
                vmSize: vmConfig.size,
                vmSpecs: vmConfig.description,
                expiresAt,
                status: 'running'
            });

            return {
                success: true,
                vmName,
                publicIP: publicIPResult.ipAddress,
                username: customUsername,
                password: customPassword,
                vmSpecs: vmConfig.description,
                vmSize: vmConfig.size,
                expiresAt
            };

        } catch (error) {
            console.error('Erro ao criar VM customizada:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async createVM(userId, durationHours, requestGPU = false) {
        const vmName = `vm-${userId}-${Date.now()}`;
        const password = this.generatePassword();
        
        try {
            // Encontrar o melhor tamanho de VM disponível
            let vmConfig;
            if (requestGPU) {
                vmConfig = await this.vmSizeManager.findGPUSize();
                if (!vmConfig) {
                    console.log('⚠️ GPU não disponível, usando VM potente normal');
                    vmConfig = await this.vmSizeManager.findBestAvailableSize();
                }
            } else {
                vmConfig = await this.vmSizeManager.findBestAvailableSize();
            }

            console.log(`🚀 Criando VM: ${vmConfig.description}`);

            // Criar IP público
            const publicIPName = `${vmName}-ip`;
            const publicIPParams = {
                location: process.env.AZURE_LOCATION,
                publicIPAllocationMethod: 'Static',
                sku: { name: 'Standard' }
            };

            console.log(`Criando IP público: ${publicIPName}`);
            const publicIPResult = await this.networkClient.publicIPAddresses.beginCreateOrUpdateAndWait(
                process.env.AZURE_RESOURCE_GROUP,
                publicIPName,
                publicIPParams
            );

            // Criar interface de rede
            const nicName = `${vmName}-nic`;
            const nicParams = {
                location: process.env.AZURE_LOCATION,
                ipConfigurations: [{
                    name: 'ipconfig1',
                    publicIPAddress: { id: publicIPResult.id },
                    subnet: {
                        id: `/subscriptions/${process.env.AZURE_SUBSCRIPTION_ID}/resourceGroups/${process.env.AZURE_RESOURCE_GROUP}/providers/Microsoft.Network/virtualNetworks/default-vnet/subnets/default`
                    }
                }]
            };

            console.log(`Criando interface de rede: ${nicName}`);
            const nicResult = await this.networkClient.networkInterfaces.beginCreateOrUpdateAndWait(
                process.env.AZURE_RESOURCE_GROUP,
                nicName,
                nicParams
            );

            // Configurar disco de alta performance
            const osDiskConfig = {
                createOption: 'FromImage',
                managedDisk: {
                    storageAccountType: 'Premium_LRS' // SSD Premium para máxima performance
                },
                diskSizeGB: 256 // Disco maior para melhor performance
            };

            // Criar VM com configuração otimizada
            const vmParams = {
                location: process.env.AZURE_LOCATION,
                hardwareProfile: {
                    vmSize: vmConfig.size
                },
                storageProfile: {
                    imageReference: {
                        publisher: process.env.AZURE_VM_IMAGE_PUBLISHER,
                        offer: process.env.AZURE_VM_IMAGE_OFFER,
                        sku: process.env.AZURE_VM_IMAGE_SKU,
                        version: 'latest'
                    },
                    osDisk: osDiskConfig
                },
                osProfile: {
                    computerName: vmName,
                    adminUsername: process.env.AZURE_VM_ADMIN_USERNAME,
                    adminPassword: password,
                    windowsConfiguration: {
                        enableAutomaticUpdates: false,
                        provisionVMAgent: true,
                        // Configurações para máxima performance
                        timeZone: 'E. South America Standard Time'
                    }
                },
                networkProfile: {
                    networkInterfaces: [{
                        id: nicResult.id
                    }]
                },
                // Configurações adicionais para performance
                priority: 'Regular', // VM dedicada, não spot
                evictionPolicy: undefined
            };

            console.log(`Criando VM potente: ${vmName} (${vmConfig.size})`);
            const vmResult = await this.computeClient.virtualMachines.beginCreateOrUpdateAndWait(
                process.env.AZURE_RESOURCE_GROUP,
                vmName,
                vmParams
            );

            // Salvar no banco de dados
            const expiresAt = new Date(Date.now() + (durationHours * 60 * 60 * 1000));
            await this.database.saveVM({
                vmName,
                userId,
                publicIP: publicIPResult.ipAddress,
                password,
                vmSize: vmConfig.size,
                vmSpecs: vmConfig.description,
                expiresAt,
                status: 'running'
            });

            return {
                success: true,
                vmName,
                publicIP: publicIPResult.ipAddress,
                password,
                vmSpecs: vmConfig.description,
                vmSize: vmConfig.size,
                expiresAt
            };

        } catch (error) {
            console.error('Erro ao criar VM:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async deleteVM(vmName) {
        try {
            console.log(`Deletando VM: ${vmName}`);
            
            // Deletar VM
            await this.computeClient.virtualMachines.beginDeleteAndWait(
                process.env.AZURE_RESOURCE_GROUP,
                vmName
            );

            // Deletar interface de rede
            const nicName = `${vmName}-nic`;
            await this.networkClient.networkInterfaces.beginDeleteAndWait(
                process.env.AZURE_RESOURCE_GROUP,
                nicName
            );

            // Deletar IP público
            const publicIPName = `${vmName}-ip`;
            await this.networkClient.publicIPAddresses.beginDeleteAndWait(
                process.env.AZURE_RESOURCE_GROUP,
                publicIPName
            );

            // Deletar disco (opcional)
            try {
                const diskName = `${vmName}_OsDisk_1`;
                await this.computeClient.disks.beginDeleteAndWait(
                    process.env.AZURE_RESOURCE_GROUP,
                    diskName
                );
            } catch (diskError) {
                console.log('Disco não encontrado ou já deletado');
            }

            // Remover do banco de dados
            await this.database.deleteVM(vmName);

            return { success: true };

        } catch (error) {
            console.error('Erro ao deletar VM:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async getVMStatus(vmName) {
        try {
            const vm = await this.computeClient.virtualMachines.get(
                process.env.AZURE_RESOURCE_GROUP,
                vmName,
                { expand: 'instanceView' }
            );

            const powerState = vm.instanceView?.statuses?.find(
                status => status.code?.startsWith('PowerState/')
            )?.displayStatus || 'Desconhecido';

            // Obter IP público
            const nicName = `${vmName}-nic`;
            const publicIPName = `${vmName}-ip`;
            
            let publicIP = 'Não disponível';
            try {
                const publicIPResult = await this.networkClient.publicIPAddresses.get(
                    process.env.AZURE_RESOURCE_GROUP,
                    publicIPName
                );
                publicIP = publicIPResult.ipAddress || 'Não atribuído';
            } catch (ipError) {
                console.log('IP público não encontrado');
            }

            return {
                powerState,
                publicIP,
                location: vm.location
            };

        } catch (error) {
            console.error('Erro ao obter status da VM:', error);
            throw error;
        }
    }

    async checkExpiredVMs() {
        try {
            const expiredVMs = await this.database.getExpiredVMs();
            
            for (const vm of expiredVMs) {
                console.log(`Deletando VM expirada: ${vm.vmName}`);
                await this.deleteVM(vm.vmName);
            }

            if (expiredVMs.length > 0) {
                console.log(`${expiredVMs.length} VMs expiradas foram deletadas.`);
            }

        } catch (error) {
            console.error('Erro ao verificar VMs expiradas:', error);
        }
    }

    generatePassword() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
        let password = '';
        
        // Garantir pelo menos uma maiúscula, minúscula, número e símbolo
        password += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)];
        password += 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)];
        password += '0123456789'[Math.floor(Math.random() * 10)];
        password += '!@#$%^&*'[Math.floor(Math.random() * 8)];
        
        // Completar com caracteres aleatórios
        for (let i = 4; i < 16; i++) {
            password += chars[Math.floor(Math.random() * chars.length)];
        }
        
        // Embaralhar a senha
        return password.split('').sort(() => Math.random() - 0.5).join('');
    }
}

module.exports = VMManager;