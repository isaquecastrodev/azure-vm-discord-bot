# Dockerfile para hospedar o bot
FROM node:18-alpine

# Criar diretório da aplicação
WORKDIR /app

# Copiar package.json e package-lock.json
COPY package*.json ./

# Instalar dependências
RUN npm ci --only=production

# Copiar código fonte
COPY . .

# Criar diretório para dados
RUN mkdir -p data

# Expor porta (se necessário para health checks)
EXPOSE 3000

# Comando para iniciar o bot
CMD ["npm", "start"]