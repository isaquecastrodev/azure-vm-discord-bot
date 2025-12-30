const { ComputeManagementClient } = require('@azure/arm-compute');
const { DefaultAzureCredential } = require('@azure/identity');

class VMSizeManager {
    constructor() {
        this.credential = new DefaultAzureCredential();
        this.computeClient = new ComputeManagementClient(
            this.credential,
            process.env.AZURE_SUBSCRIPTION_ID
        );
        
        // VMs ordenadas da mais potente para a mais básica
        this.vmSizesPriority = [
            // Série D - Máximo Performance (até 32 vCPUs, 128GB RAM)
            { size: 'Standard_D32s_v3', vcpus: 32, ram: 128, description: '🚀 ULTRA (32 vCPUs, 128GB RAM)' },
            { size: 'Standard_D16s_v3', vcpus: 16, ram: 64, description: '💪 EXTREMA (16 vCPUs, 64GB RAM)' },
            { size: 'Standard_D8s_v3', vcpus: 8, ram: 32, description: '⚡ ALTA (8 vCPUs, 32GB RAM)' },
            { size: 'Standard_D4s_v3', vcpus: 4, ram: 16, description: '🔥 MÉDIA+ (4 vCPUs, 16GB RAM)' },
            
            // Série B - Burstable (mais econômica mas ainda potente)
            { size: 'Standard_B8ms', vcpus: 8, ram: 32, description: '💎 MÉDIA (8 vCPUs, 32GB RAM)' },
            { size: 'Standard_B4ms', vcpus: 4, ram: 16, description: '⭐ BÁSICA+ (4 vCPUs, 16GB RAM)' },
            { size: 'Standard_B2s', vcpus: 2, ram: 4, description: '📱 BÁSICA (2 vCPUs, 4GB RAM)' }
        ];
    }

    async findBestAvailableSize() {
        console.log('🔍 Procurando o melhor tamanho de VM disponível...');
        
        try {
            // Obter todos os tamanhos disponíveis na região
            const availableSizes = await this.computeClient.virtualMachineSizes.list(
                process.env.AZURE_LOCATION
            );
            
            const availableSizeNames = availableSizes.map(size => size.name);
            console.log(`📋 Tamanhos disponíveis na região: ${availableSizeNames.length}`);
            
            // Verificar cotas disponíveis
            const quotas = await this.checkQuotas();
            
            // Encontrar o melhor tamanho que atende aos critérios
            for (const vmConfig of this.vmSizesPriority) {
                const isAvailable = availableSizeNames.includes(vmConfig.size);
                const hasQuota = quotas[this.getQuotaFamily(vmConfig.size)] >= vmConfig.vcpus;
                
                console.log(`🔍 Testando ${vmConfig.size}: Disponível=${isAvailable}, Quota=${hasQuota}`);
                
                if (isAvailable && hasQuota) {
                    console.log(`✅ Melhor VM encontrada: ${vmConfig.description}`);
                    return vmConfig;
                }
            }
            
            // Se nenhuma funcionar, usar a mais básica
            console.log('⚠️ Usando VM básica como fallback');
            return this.vmSizesPriority[this.vmSizesPriority.length - 1];
            
        } catch (error) {
            console.error('❌ Erro ao verificar tamanhos:', error.message);
            // Retornar VM potente como padrão
            return this.vmSizesPriority[1]; // Standard_D16s_v3
        }
    }

    async checkQuotas() {
        try {
            const quotas = {};
            
            // Verificar cotas principais
            const quotaResponse = await this.computeClient.usage.list(process.env.AZURE_LOCATION);
            
            for (const quota of quotaResponse) {
                if (quota.name && quota.name.localizedValue) {
                    const quotaName = quota.name.localizedValue;
                    const available = quota.limit - quota.currentValue;
                    
                    // Mapear nomes de cotas para famílias
                    if (quotaName.includes('Standard D Family')) {
                        quotas['StandardDFamily'] = available;
                    } else if (quotaName.includes('Standard B Family')) {
                        quotas['StandardBFamily'] = available;
                    } else if (quotaName.includes('Total Regional')) {
                        quotas['TotalRegional'] = available;
                    }
                }
            }
            
            console.log('📊 Cotas disponíveis:', quotas);
            return quotas;
            
        } catch (error) {
            console.error('⚠️ Erro ao verificar cotas, assumindo disponível:', error.message);
            // Assumir cotas altas se não conseguir verificar
            return {
                'StandardDFamily': 100,
                'StandardBFamily': 100,
                'TotalRegional': 100
            };
        }
    }

    getQuotaFamily(vmSize) {
        if (vmSize.includes('Standard_D')) {
            return 'StandardDFamily';
        } else if (vmSize.includes('Standard_B')) {
            return 'StandardBFamily';
        }
        return 'TotalRegional';
    }

    async getVMSpecs(vmSize) {
        const vmConfig = this.vmSizesPriority.find(vm => vm.size === vmSize);
        return vmConfig || this.vmSizesPriority[this.vmSizesPriority.length - 1];
    }

    // Método para criar VM com GPU (se disponível)
    async findGPUSize() {
        const gpuSizes = [
            { size: 'Standard_NC6s_v3', vcpus: 6, ram: 112, gpu: 'Tesla V100', description: '🎮 GPU GAMING (Tesla V100)' },
            { size: 'Standard_NC4as_T4_v3', vcpus: 4, ram: 28, gpu: 'Tesla T4', description: '🎯 GPU BÁSICA (Tesla T4)' }
        ];

        try {
            const availableSizes = await this.computeClient.virtualMachineSizes.list(
                process.env.AZURE_LOCATION
            );
            
            const availableSizeNames = availableSizes.map(size => size.name);
            
            for (const gpuConfig of gpuSizes) {
                if (availableSizeNames.includes(gpuConfig.size)) {
                    console.log(`🎮 VM com GPU encontrada: ${gpuConfig.description}`);
                    return gpuConfig;
                }
            }
            
            return null;
        } catch (error) {
            console.error('❌ Erro ao verificar VMs com GPU:', error.message);
            return null;
        }
    }
}

module.exports = VMSizeManager;