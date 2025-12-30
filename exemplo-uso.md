# 🚀 Como Usar o Bot - Exemplos Práticos

## 📋 Comandos Disponíveis

### 1. **Criar VM Instantânea (Recomendado)**
```
!criarvm 6 admin MinhaSenh@123
```
- **6**: Duração em horas (1-168)
- **admin**: Nome do usuário para login
- **MinhaSenh@123**: Senha (deve ter maiúscula, minúscula, número e símbolo)

**Resultado:**
- ✅ Cria a VM mais potente disponível
- 📧 Envia dados de conexão na DM
- 🔗 IP público para conectar via RDP

### 2. **Criar VM com Interface**
```
!criarvm
```
- Mostra botões para escolher tempo
- Opção de VM com GPU para gaming
- Senha gerada automaticamente

### 3. **Listar VMs Ativas**
```
!listarvm
```
- Mostra todas as VMs rodando
- Especificações de cada VM
- Tempo restante

### 4. **Ver Status de VM**
```
!statusvm vm-123456789-1640995200000
```
- Status atual da VM
- IP público
- Localização

### 5. **Deletar VM**
```
!deletarvm vm-123456789-1640995200000
```
- Deleta VM específica
- Libera recursos imediatamente

## 💡 Exemplos de Senhas Válidas

✅ **Válidas:**
- `MinhaSenh@123`
- `Gamer2024!`
- `Azure#2024`
- `Loja$ecreta99`

❌ **Inválidas:**
- `123456` (muito simples)
- `senha` (sem maiúscula/número/símbolo)
- `SENHA123` (sem minúscula/símbolo)

## 🎮 Tipos de VM Criadas

### **VM Ultra Potente (Padrão)**
- 🚀 Até 32 vCPUs, 128GB RAM
- 💿 SSD Premium 256GB
- ⚡ Máxima performance para qualquer uso

### **VM com GPU (Botão especial)**
- 🎮 Tesla V100 ou Tesla T4
- 🖥️ Ideal para gaming, IA, renderização
- 💪 Processamento gráfico avançado

## 📱 Como Conectar na VM

### **Windows (RDP nativo):**
1. Abra "Conexão de Área de Trabalho Remota"
2. Digite o IP da VM
3. Use o usuário e senha fornecidos

### **Mac:**
1. Baixe "Microsoft Remote Desktop"
2. Adicione nova conexão
3. Configure IP, usuário e senha

### **Mobile:**
1. Baixe "RD Client" (Microsoft)
2. Adicione conexão
3. Configure dados da VM

## ⏰ Gestão de Tempo

- **Mínimo**: 1 hora
- **Máximo**: 168 horas (1 semana)
- **Deletar automático**: VM é removida quando expira
- **Extensão**: Crie nova VM se precisar de mais tempo

## 🔒 Segurança

- 🔐 Senhas enviadas por DM (privado)
- 🌍 IP público único para cada VM
- 🗑️ Limpeza automática quando expira
- 📊 Logs de todas as operações

## 💰 Otimização de Custos

- ⚡ Bot sempre escolhe a VM mais potente **disponível**
- 📊 Verifica cotas antes de criar
- 🗑️ Deletar automático evita custos desnecessários
- 💡 Use tempos menores para testes

## 🆘 Solução de Problemas

### **"Erro ao criar VM"**
- Verifique se há cota disponível
- Aguarde alguns minutos e tente novamente
- Use `!listarvm` para ver VMs ativas

### **"Não consigo conectar"**
- Aguarde 3-5 minutos após criação
- Verifique se o IP está correto
- Confirme usuário e senha

### **"Senha inválida"**
- Use pelo menos 8 caracteres
- Inclua: maiúscula, minúscula, número, símbolo
- Evite caracteres especiais como ç, ã, etc.

## 🎯 Dicas Pro

1. **Para gaming**: Use o botão "GPU Gaming"
2. **Para trabalho**: Comando direto é mais rápido
3. **Para testes**: Use 1-2 horas primeiro
4. **Para projetos**: Use 12-24 horas
5. **Backup importante**: Salve arquivos antes da VM expirar

## 📞 Comandos de Ajuda

```
!help - Mostra todos os comandos
!listarvm - Ver VMs ativas
!statusvm <nome> - Status detalhado
```

---

**🚀 Aproveite suas VMs ultra potentes na Azure!**