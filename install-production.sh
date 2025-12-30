#!/bin/bash

# Script de instalação para servidor de produção

echo "🚀 Instalando Azure VM Discord Bot em produção..."

# Atualizar sistema
echo "📦 Atualizando sistema..."
sudo apt update && sudo apt upgrade -y

# Instalar Node.js 18
echo "📥 Instalando Node.js 18..."
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Instalar Docker
echo "🐳 Instalando Docker..."
sudo apt-get install -y apt-transport-https ca-certificates curl gnupg lsb-release
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /usr/share/keyrings/docker-archive-keyring.gpg
echo "deb [arch=amd64 signed-by=/usr/share/keyrings/docker-archive-keyring.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io

# Instalar Docker Compose
echo "🔧 Instalando Docker Compose..."
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Instalar PM2 globalmente
echo "⚙️ Instalando PM2..."
sudo npm install -g pm2

# Criar usuário para o bot
echo "👤 Criando usuário do bot..."
sudo useradd -m -s /bin/bash azurebot
sudo usermod -aG docker azurebot

# Criar diretórios
echo "📁 Criando diretórios..."
sudo mkdir -p /opt/azure-vm-bot
sudo chown azurebot:azurebot /opt/azure-vm-bot

# Configurar firewall
echo "🔥 Configurando firewall..."
sudo ufw allow 22/tcp
sudo ufw allow 3000/tcp
sudo ufw --force enable

# Instalar dependências do projeto
echo "📦 Instalando dependências do projeto..."
cd /opt/azure-vm-bot
sudo -u azurebot npm install --production

# Configurar PM2 para iniciar no boot
echo "🔄 Configurando PM2 para iniciar no boot..."
sudo env PATH=$PATH:/usr/bin /usr/lib/node_modules/pm2/bin/pm2 startup systemd -u azurebot --hp /home/azurebot

echo "✅ Instalação concluída!"
echo ""
echo "📋 Próximos passos:"
echo "1. Copie seus arquivos para /opt/azure-vm-bot"
echo "2. Configure o arquivo .env"
echo "3. Execute: sudo -u azurebot pm2 start ecosystem.config.js --env production"
echo "4. Execute: sudo -u azurebot pm2 save"
echo ""
echo "🔍 Comandos úteis:"
echo "- Ver logs: sudo -u azurebot pm2 logs"
echo "- Status: sudo -u azurebot pm2 status"
echo "- Restart: sudo -u azurebot pm2 restart azure-vm-discord-bot"