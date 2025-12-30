# 🎮 Exemplos de Atividades para o Bot

## 🎯 Como Alterar a Atividade

Use o comando: `!setactivity <nome do jogo/atividade>`

## 🎮 Jogos Populares

```bash
!setactivity Red Dead Redemption 2
!setactivity Grand Theft Auto V
!setactivity Cyberpunk 2077
!setactivity Call of Duty: Modern Warfare
!setactivity Fortnite
!setactivity Minecraft
!setactivity Valorant
!setactivity League of Legends
!setactivity Counter-Strike 2
!setactivity Apex Legends
!setactivity Rocket League
!setactivity FIFA 24
!setactivity The Witcher 3
!setactivity Elden Ring
!setactivity God of War
```

## 💻 Atividades de Trabalho

```bash
!setactivity Gerenciando VMs Azure
!setactivity Criando Servidores
!setactivity Monitorando Sistemas
!setactivity Configurando Cloud
!setactivity Desenvolvendo Bots
!setactivity Administrando Servidores
!setactivity Otimizando Performance
!setactivity Fazendo Backup
```

## 🎨 Atividades Criativas

```bash
!setactivity Editando Videos
!setactivity Criando Arte Digital
!setactivity Streaming no Twitch
!setactivity Gravando Podcast
!setactivity Fazendo Música
!setactivity Desenvolvendo Apps
!setactivity Criando Conteúdo
```

## 🎯 Atividades Personalizadas

```bash
!setactivity com suas VMs na Azure
!setactivity Loja de VMs Premium
!setactivity Serviços de Cloud Gaming
!setactivity VMs Ultra Potentes 24/7
!setactivity Azure VM Manager Pro
!setactivity Criando PCs Virtuais
!setactivity Hospedagem Premium
```

## 🔄 Atividades Dinâmicas

O bot pode ter diferentes atividades baseadas no contexto:

### **Quando há VMs ativas:**
```bash
!setactivity Gerenciando 5 VMs ativas
!setactivity Monitorando servidores
```

### **Quando não há VMs:**
```bash
!setactivity Aguardando pedidos
!setactivity Pronto para criar VMs
```

### **Durante manutenção:**
```bash
!setactivity Em manutenção
!setactivity Atualizando sistemas
```

## ⚙️ Configuração Automática

Para atividade automática baseada no status, você pode modificar o código:

```javascript
// Exemplo de atividade dinâmica
async function updateDynamicActivity() {
    const activeVMs = await database.getAllActiveVMs();
    const vmCount = activeVMs.length;
    
    let activity;
    if (vmCount === 0) {
        activity = 'Aguardando pedidos de VM';
    } else if (vmCount === 1) {
        activity = 'Gerenciando 1 VM ativa';
    } else {
        activity = `Gerenciando ${vmCount} VMs ativas`;
    }
    
    client.user.setActivity(activity, { type: ActivityType.Playing });
}
```

## 🎮 Atividade Atual

**Padrão:** "Red Dead Redemption 2"

Para alterar: `!setactivity <nova atividade>`

---

**💡 Dica:** A atividade é atualizada automaticamente a cada 30 minutos para garantir que permaneça visível!