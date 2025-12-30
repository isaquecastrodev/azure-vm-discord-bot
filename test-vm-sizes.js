// Script para testar quais tamanhos de VM estão disponíveis na sua conta
require('dotenv').config();
const { ComputeManagementClient } = require('@azure/arm-compute');
const { DefaultAzureCredential } = require('@azure/identity');

async function testVMSizes() {
    try {
        console.log('🔍 Testando tamanhos de VM disponíveis...');
        
        const credential = new DefaultAzureCredential();
        const client = new ComputeManagementClient(credential, process.env.AZURE_SUBSCRIPTION_ID);
        
        // Obter tamanhos disponíveis
        const sizes = await client.virtualMachineSizes.list(process.env.AZURE_LOCATION);
        
        console.log(`\\n📋 Tamanhos disponíveis na região ${process.env.AZURE_LOCATION}:\\n`);
        
        // Filtrar e mostrar os mais potentes
        const potentSizes = sizes.filter(size => 
            size.name.includes('Standard_D') || 
            size.name.includes('Standard_B') ||
            size.name.includes('Standard_NC')
        ).sort((a, b) => b.numberOfCores - a.numberOfCores);
        
        potentSizes.slice(0, 15).forEach(size => {
            const ramGB = Math.round(size.memoryInMB / 1024);
            const diskGB = Math.round(size.osDiskSizeInMB / 1024);
            
            let category = '💻';
            if (size.name.includes('NC')) category = '🎮'; // GPU
            else if (size.numberOfCores >= 16) category = '🚀'; // Ultra
            else if (size.numberOfCores >= 8) category = '💪'; // Alta
            else if (size.numberOfCores >= 4) category = '⚡'; // Média
            
            console.log(`${category} ${size.name}: ${size.numberOfCores} vCPUs, ${ramGB}GB RAM, ${diskGB}GB Disco`);
        });
        
        // Verificar cotas
        console.log('\\n📊 Verificando cotas...');
        const quotas = await client.usage.list(process.env.AZURE_LOCATION);
        
        for (const quota of quotas) {
            if (quota.name && quota.name.localizedValue) {
                const quotaName = quota.name.localizedValue;
                if (quotaName.includes('Family') || quotaName.includes('Regional')) {
                    const available = quota.limit - quota.currentValue;
                    console.log(`📈 ${quotaName}: ${available}/${quota.limit} disponível`);
                }
            }
        }
        
        console.log('\\n✅ Teste concluído! O bot usará automaticamente o melhor tamanho disponível.');
        
    } catch (error) {
        console.error('❌ Erro no teste:', error.message);
        console.log('\\n💡 Verifique se suas credenciais Azure estão corretas no .env');
    }
}

testVMSizes();