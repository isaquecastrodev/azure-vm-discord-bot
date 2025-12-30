# Configuração Azure - Passo a Passo

## 1. Criar Resource Group

```bash
# Via Azure CLI
az group create --name "rg-discord-vms" --location "brazilsouth"
```

Ou pelo Portal Azure:
1. Acesse portal.azure.com
2. Procure por "Resource groups"
3. Clique em "Create"
4. Nome: `rg-discord-vms`
5. Region: `Brazil South`

## 2. Criar Virtual Network

```bash
# Via Azure CLI
az network vnet create \
  --resource-group rg-discord-vms \
  --name default-vnet \
  --address-prefix 10.0.0.0/16 \
  --subnet-name default \
  --subnet-prefix 10.0.1.0/24 \
  --location brazilsouth
```

Ou pelo Portal:
1. Procure por "Virtual networks"
2. Clique em "Create"
3. Resource group: `rg-discord-vms`
4. Name: `default-vnet`
5. Region: `Brazil South`
6. IPv4 address space: `10.0.0.0/16`
7. Subnet name: `default`
8. Subnet address range: `10.0.1.0/24`

## 3. Criar Service Principal

```bash
# Via Azure CLI
az ad sp create-for-rbac --name "discord-vm-bot" --role contributor --scopes /subscriptions/YOUR_SUBSCRIPTION_ID
```

Isso retornará:
```json
{
  "appId": "seu-client-id",
  "displayName": "discord-vm-bot",
  "password": "seu-client-secret",
  "tenant": "seu-tenant-id"
}
```

## 4. Configurar Network Security Group (Opcional)

Para permitir RDP nas VMs:

```bash
az network nsg create \
  --resource-group rg-discord-vms \
  --name vm-nsg \
  --location brazilsouth

az network nsg rule create \
  --resource-group rg-discord-vms \
  --nsg-name vm-nsg \
  --name AllowRDP \
  --protocol tcp \
  --priority 1000 \
  --destination-port-range 3389 \
  --access allow
```

## 5. Verificar Cotas

Verifique se você tem cota suficiente para VMs:
1. Portal Azure > Subscriptions > sua subscription
2. Usage + quotas
3. Procure por "Standard BS Family vCPUs" (ou o tipo que você vai usar)
4. Certifique-se de ter pelo menos 10-20 vCPUs disponíveis

## 6. Testar Configuração

Use este script para testar se tudo está funcionando:

```javascript
// test-azure.js
require('dotenv').config();
const { ComputeManagementClient } = require('@azure/arm-compute');
const { DefaultAzureCredential } = require('@azure/identity');

async function testAzure() {
    try {
        const credential = new DefaultAzureCredential();
        const client = new ComputeManagementClient(credential, process.env.AZURE_SUBSCRIPTION_ID);
        
        console.log('Testando conexão com Azure...');
        const vms = await client.virtualMachines.list(process.env.AZURE_RESOURCE_GROUP);
        console.log('✅ Conexão com Azure funcionando!');
        console.log(`VMs encontradas: ${vms.length || 0}`);
    } catch (error) {
        console.error('❌ Erro na conexão:', error.message);
    }
}

testAzure();
```

Execute com: `node test-azure.js`

## Variáveis de Ambiente Necessárias

```env
AZURE_CLIENT_ID=appId_do_service_principal
AZURE_CLIENT_SECRET=password_do_service_principal  
AZURE_TENANT_ID=tenant_do_service_principal
AZURE_SUBSCRIPTION_ID=seu_subscription_id
AZURE_RESOURCE_GROUP=rg-discord-vms
AZURE_LOCATION=brazilsouth
```

## Custos Estimados

Para VMs Standard_B2s (2 vCPUs, 4GB RAM):
- Por hora: ~R$ 0,30
- Por dia (24h): ~R$ 7,20
- Por mês: ~R$ 216,00

**Importante**: VMs são cobradas por hora de uso. O bot deleta automaticamente quando expira!