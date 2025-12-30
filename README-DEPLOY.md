# 🚀 Deploy do Azure VM Discord Bot

## 📋 Opções de Hospedagem

### 1. **VPS/Cloud (Recomendado)**
- **DigitalOcean**: $5-10/mês
- **Linode**: $5-10/mês  
- **AWS EC2**: $3-15/mês
- **Azure VM**: $5-20/mês
- **Google Cloud**: $5-15/mês

### 2. **Hospedagem Gratuita**
- **Railway**: 500h/mês grátis
- **Render**: 750h/mês grátis
- **Heroku**: Planos pagos apenas

## 🔧 Deploy com PM2 (VPS)

### 1. **Preparar Servidor**
```bash
# Executar no servidor
curl -fsSL https://raw.githubusercontent.com/seu-repo/azure-vm-bot/main/install-production.sh | bash
```

### 2. **Enviar Código**
```bash
# No seu computador
scp -r . user@seu-servidor:/opt/azure-vm-bot/
```

### 3. **Configurar .env**
```bash
# No servidor
sudo -u azurebot nano /opt/azure-vm-bot/.env
```

### 4. **Iniciar Bot**
```bash
# No servidor
cd /opt/azure-vm-bot
sudo -u azurebot pm2 start ecosystem.config.js --env production
sudo -u azurebot pm2 save
```

## 🐳 Deploy com Docker

### 1. **Construir Imagem**
```bash
docker build -t azure-vm-bot .
```

### 2. **Executar Container**
```bash
docker-compose up -d
```

### 3. **Verificar Status**
```bash
docker-compose ps
docker-compose logs -f
```

## ☁️ Deploy no Railway

### 1. **Conectar GitHub**
- Acesse [railway.app](https://railway.app)
- Conecte seu repositório GitHub
- Selecione o projeto

### 2. **Configurar Variáveis**
No painel Railway, adicione:
```
DISCORD_TOKEN=seu_token
AZURE_CLIENT_ID=xxx
AZURE_CLIENT_SECRET=xxx
AZURE_TENANT_ID=xxx
AZURE_SUBSCRIPTION_ID=xxx
AZURE_RESOURCE_GROUP=rg-discord-vms
AZURE_LOCATION=brazilsouth
ALLOWED_CHANNEL_ID=xxx
```

### 3. **Deploy Automático**
- Railway detecta automaticamente Node.js
- Deploy acontece a cada push no GitHub

## 🔍 Monitoramento

### **Health Check**
```bash
curl http://seu-servidor:3000/health
```

### **Logs PM2**
```bash
pm2 logs azure-vm-discord-bot
pm2 monit
```

### **Logs Docker**
```bash
docker-compose logs -f
```

## 🔒 Segurança

### **Firewall**
```bash
# Permitir apenas portas necessárias
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 3000/tcp  # Health check
sudo ufw enable
```

### **SSL/HTTPS (Opcional)**
```bash
# Instalar Certbot
sudo apt install certbot
sudo certbot certonly --standalone -d seu-dominio.com
```

### **Backup Automático**
```bash
# Adicionar ao crontab
0 2 * * * tar -czf /backup/bot-$(date +\%Y\%m\%d).tar.gz /opt/azure-vm-bot/data
```

## 📊 Comandos de Produção

### **PM2**
```bash
pm2 start ecosystem.config.js --env production  # Iniciar
pm2 stop azure-vm-discord-bot                   # Parar
pm2 restart azure-vm-discord-bot                # Reiniciar
pm2 logs azure-vm-discord-bot                   # Ver logs
pm2 monit                                        # Monitor
pm2 save                                         # Salvar config
```

### **Docker**
```bash
docker-compose up -d          # Iniciar
docker-compose down           # Parar
docker-compose restart        # Reiniciar
docker-compose logs -f        # Ver logs
docker-compose ps             # Status
```

## 🚨 Troubleshooting

### **Bot não conecta**
1. Verificar token Discord no .env
2. Verificar permissões do bot
3. Verificar logs: `pm2 logs`

### **Erro Azure**
1. Verificar credenciais Azure no .env
2. Testar conexão: `npm run test-azure`
3. Verificar cotas Azure

### **VM não cria**
1. Verificar Resource Group existe
2. Verificar Virtual Network configurada
3. Verificar cotas disponíveis

### **Performance**
```bash
# Verificar uso de recursos
htop
df -h
free -h

# Logs de performance
pm2 monit
```

## 📈 Escalabilidade

### **Múltiplas Instâncias**
```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'azure-vm-bot',
    script: 'src/index.js',
    instances: 2,  // Múltiplas instâncias
    exec_mode: 'cluster'
  }]
};
```

### **Load Balancer**
```yaml
# docker-compose.yml
version: '3.8'
services:
  bot1:
    build: .
    environment:
      - INSTANCE_ID=1
  bot2:
    build: .
    environment:
      - INSTANCE_ID=2
```

## 💰 Custos Estimados

### **Hospedagem**
- VPS básico: $5-10/mês
- VPS premium: $20-50/mês
- Railway: Grátis até 500h/mês

### **Azure VMs**
- Standard_B2s: ~R$ 0,30/hora
- Standard_D4s_v3: ~R$ 1,20/hora
- Standard_D16s_v3: ~R$ 4,80/hora

### **Total Mensal (estimativa)**
- Hospedagem: $10/mês
- VMs Azure: Depende do uso
- **Exemplo**: 100h de VMs/mês = ~R$ 120

---

**🚀 Bot pronto para produção!**