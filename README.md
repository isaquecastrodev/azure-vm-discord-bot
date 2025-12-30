# Bot Discord Azure VM Manager

Bot Discord para gerenciar máquinas virtuais da Azure automaticamente para sua loja.

## 🚀 Funcionalidades

- ✅ Criar VMs da Azure via comandos Discord
- ⏰ Seleção de tempo de duração (1h, 6h, 12h, 24h ou personalizado)
- 🗑️ Deletar VMs automaticamente quando expira o plano
- 📋 Listar VMs ativas
- 🔍 Verificar status das VMs
- 🔐 Geração automática de senhas seguras
- 📊 Monitoramento automático de expiração

## 📋 Pré-requisitos

1. **Conta Azure** com permissões para criar VMs
2. **Bot Discord** criado no Discord Developer Portal
3. **Node.js** versão 16 ou superior
4. **Resource Group** criado na Azure
5. **Virtual Network** configurada na Azure

## ⚙️ Configuração

### 1. Instalar dependências
```bash
npm install
```

### 2. Configurar variáveis de ambiente
Copie o arquivo `.env.example` para `.env` e preencha:

```env
# Discord Bot Token
DISCORD_TOKEN=seu_token_do_bot_aqui

# Azure Credentials
AZURE_CLIENT_ID=seu_client_id_aqui
AZURE_CLIENT_SECRET=seu_client_secret_aqui
AZURE_TENANT_ID=seu_tenant_id_aqui
AZURE_SUBSCRIPTION_ID=seu_subscription_id_aqui

# Azure VM Configuration
AZURE_RESOURCE_GROUP=sua_resource_group
AZURE_LOCATION=brazilsouth
AZURE_VM_SIZE=Standard_B2s
AZURE_VM_IMAGE_PUBLISHER=MicrosoftWindowsServer
AZURE_VM_IMAGE_OFFER=WindowsServer
AZURE_VM_IMAGE_SKU=2022-Datacenter
AZURE_VM_ADMIN_USERNAME=azureuser

# Bot Configuration
ALLOWED_CHANNEL_ID=id_do_canal_permitido
ADMIN_ROLE_ID=id_do_cargo_admin
```

### 3. Configurar Azure Service Principal

1. Acesse o Azure Portal
2. Vá em "Azure Active Directory" > "App registrations"
3. Clique em "New registration"
4. Anote o `Application (client) ID` e `Directory (tenant) ID`
5. Vá em "Certificates & secrets" > "New client secret"
6. Anote o valor do secret
7. Vá em "Subscriptions" > sua subscription > "Access control (IAM)"
8. Adicione o service principal com role "Contributor"

### 4. Configurar Discord Bot

1. Acesse https://discord.com/developers/applications
2. Crie uma nova aplicação
3. Vá em "Bot" e copie o token
4. Ative as seguintes intents:
   - Message Content Intent
   - Server Members Intent
5. Convide o bot para seu servidor com permissões:
   - Send Messages
   - Use Slash Commands
   - Embed Links
   - Add Reactions

## 🎮 Comandos

| Comando | Descrição |
|---------|-----------|
| `!criarvm` | Criar nova VM com seleção de tempo |
| `!listarvm` | Listar todas as VMs ativas |
| `!deletarvm <nome>` | Deletar VM específica |
| `!statusvm <nome>` | Ver status de uma VM |
| `!help` | Mostrar ajuda |

## 🔧 Personalização

### Alterar configurações da VM

Edite as variáveis no `.env`:

```env
# Tamanhos disponíveis: Standard_B1s, Standard_B2s, Standard_D2s_v3, etc.
AZURE_VM_SIZE=Standard_B2s

# Localização (brazilsouth recomendado para Brasil)
AZURE_LOCATION=brazilsouth

# Imagem do Windows Server
AZURE_VM_IMAGE_SKU=2022-Datacenter
```

### Adicionar novos tempos de duração

Edite o arquivo `src/index.js` na função `handleCreateVM()` para adicionar novos botões.

## 🚀 Executar

### Desenvolvimento
```bash
npm run dev
```

### Produção
```bash
npm start
```

## 📁 Estrutura do Projeto

```
azure-vm-discord-bot/
├── src/
│   ├── index.js          # Bot principal
│   ├── vmManager.js      # Gerenciador de VMs
│   └── database.js       # Banco de dados local
├── data/
│   └── vms.json         # Dados das VMs (criado automaticamente)
├── .env                 # Variáveis de ambiente
├── package.json
└── README.md
```

## 🔒 Segurança

- Senhas são geradas automaticamente com 16 caracteres
- Dados sensíveis ficam em variáveis de ambiente
- Bot funciona apenas em canal específico
- Verificação de permissões por cargo

## 🐛 Troubleshooting

### Erro de autenticação Azure
- Verifique se o Service Principal tem permissões corretas
- Confirme se as credenciais no `.env` estão corretas

### Bot não responde
- Verifique se o token do Discord está correto
- Confirme se o bot tem permissões no canal
- Verifique se o `ALLOWED_CHANNEL_ID` está correto

### VM não é criada
- Verifique se o Resource Group existe
- Confirme se a Virtual Network está configurada
- Verifique cotas da Azure

## 📞 Suporte

Para dúvidas ou problemas, verifique:
1. Logs do console para erros específicos
2. Configurações do Azure
3. Permissões do bot Discord
4. Variáveis de ambiente

## 📄 Licença

MIT License - veja o arquivo LICENSE para detalhes.