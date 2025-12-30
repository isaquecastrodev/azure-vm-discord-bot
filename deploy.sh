#!/bin/bash

# Script de deploy para VPS/Cloud

echo "🚀 Iniciando deploy do Azure VM Discord Bot..."

# Parar containers existentes
echo "⏹️ Parando containers existentes..."
docker-compose down

# Fazer backup dos dados
echo "💾 Fazendo backup dos dados..."
if [ -d "data" ]; then
    cp -r data data_backup_$(date +%Y%m%d_%H%M%S)
fi

# Atualizar código
echo "📥 Atualizando código..."
git pull origin main

# Instalar dependências
echo "📦 Instalando dependências..."
npm install --production

# Construir e iniciar containers
echo "🔨 Construindo e iniciando containers..."
docker-compose up -d --build

# Verificar status
echo "✅ Verificando status..."
docker-compose ps

echo "🎉 Deploy concluído!"
echo "📊 Para ver logs: docker-compose logs -f"
echo "🔍 Para verificar status: docker-compose ps"