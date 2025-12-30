require('dotenv').config();
const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ActivityType } = require('discord.js');
const { ComputeManagementClient } = require('@azure/arm-compute');
const { DefaultAzureCredential } = require('@azure/identity');
const cron = require('node-cron');
const VMManager = require('./vmManager');
const Database = require('./database');
const logger = require('./logger');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMessageReactions
    ]
});

const vmManager = new VMManager();
const database = new Database();

// Sistema de autorização
function isAuthorizedUser(userId) {
    const authorizedUsers = process.env.AUTHORIZED_USERS ? 
        process.env.AUTHORIZED_USERS.split(',').map(id => id.trim()) : [];
    
    return authorizedUsers.includes(userId);
}

// Verificar se usuário tem cargo admin (opcional)
function hasAdminRole(member) {
    if (!process.env.ADMIN_ROLE_ID) return false;
    return member.roles.cache.has(process.env.ADMIN_ROLE_ID);
}

// Verificar se usuário pode usar o bot
function canUseBot(message) {
    const userId = message.author.id;
    const member = message.member;
    
    // Verificar se está na lista de usuários autorizados
    if (isAuthorizedUser(userId)) return true;
    
    // Verificar se tem cargo admin (se configurado)
    if (member && hasAdminRole(member)) return true;
    
    return false;
}

client.once('ready', () => {
    logger.botStarted();
    console.log(`✅ Bot conectado como ${client.user.tag}`);
    
    // Definir atividade do bot (configurável via .env)
    const activity = process.env.BOT_ACTIVITY || 'Red Dead Redemption 2';
    client.user.setActivity(activity, { 
        type: ActivityType.Playing 
    });
    
    // Atualizar atividade a cada 30 minutos para manter ativa
    setInterval(() => {
        client.user.setActivity(activity, { 
            type: ActivityType.Playing 
        });
    }, 30 * 60 * 1000); // 30 minutos
    
    console.log(`🎮 Atividade definida: Jogando ${activity}`);
    
    // Verificar VMs expiradas a cada hora
    cron.schedule('0 * * * *', async () => {
        logger.info('Verificando VMs expiradas...');
        await vmManager.checkExpiredVMs();
    });
});

client.on('messageCreate', async (message) => {
    if (message.author.bot) return;
    
    // Verificar se o usuário tem permissão
    if (!canUseBot(message)) {
        // Resposta silenciosa - não responde para usuários não autorizados
        return;
    }
    
    const args = message.content.split(' ');
    const command = args[0].toLowerCase();
    
    // Log do comando usado
    logger.commandUsed(command, message.author.id, args.slice(1));
    
    switch (command) {
        case '!criarvm':
            if (args.length >= 4) {
                // Comando direto: !criarvm tempo user senha
                await handleCreateVMDirect(message, args[1], args[2], args[3]);
            } else {
                // Interface com botões
                await handleCreateVM(message);
            }
            break;
        case '!listarvm':
            await handleListVMs(message);
            break;
        case '!deletarvm':
            await handleDeleteVM(message, args[1]);
            break;
        case '!statusvm':
            await handleVMStatus(message, args[1]);
            break;
        case '!adduser':
            await handleAddUser(message, args[1]);
            break;
        case '!removeuser':
            await handleRemoveUser(message, args[1]);
            break;
        case '!listusers':
            await handleListUsers(message);
            break;
        case '!setactivity':
            await handleSetActivity(message, args.slice(1).join(' '));
            break;
        case '!help':
            await handleHelp(message);
            break;
    }
});

async function handleAddUser(message, userId) {
    // Só o usuário principal pode adicionar outros
    if (message.author.id !== '1310948173916803076') {
        return message.reply('❌ Apenas o administrador principal pode adicionar usuários.');
    }

    if (!userId) {
        return message.reply('❌ Use: `!adduser <@usuário>` ou `!adduser <ID>`');
    }

    // Extrair ID se for menção
    const targetUserId = userId.replace(/[<@!>]/g, '');

    try {
        // Verificar se usuário existe
        const targetUser = await client.users.fetch(targetUserId);
        
        // Adicionar à lista de usuários autorizados
        const currentUsers = process.env.AUTHORIZED_USERS ? 
            process.env.AUTHORIZED_USERS.split(',').map(id => id.trim()) : [];
        
        if (currentUsers.includes(targetUserId)) {
            return message.reply(`❌ ${targetUser.username} já está autorizado.`);
        }

        currentUsers.push(targetUserId);
        
        // Atualizar variável de ambiente (temporário - requer restart para persistir)
        process.env.AUTHORIZED_USERS = currentUsers.join(',');
        
        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle('✅ Usuário Autorizado')
            .setDescription(`${targetUser.username} agora pode usar o bot!`)
            .addFields(
                { name: '👤 Usuário', value: `<@${targetUserId}>`, inline: true },
                { name: '🆔 ID', value: targetUserId, inline: true }
            )
            .setTimestamp();

        await message.reply({ embeds: [embed] });
        logger.info('Usuário adicionado', { addedBy: message.author.id, addedUser: targetUserId });

    } catch (error) {
        await message.reply('❌ Usuário não encontrado.');
    }
}

async function handleRemoveUser(message, userId) {
    // Só o usuário principal pode remover outros
    if (message.author.id !== '1310948173916803076') {
        return message.reply('❌ Apenas o administrador principal pode remover usuários.');
    }

    if (!userId) {
        return message.reply('❌ Use: `!removeuser <@usuário>` ou `!removeuser <ID>`');
    }

    // Extrair ID se for menção
    const targetUserId = userId.replace(/[<@!>]/g, '');

    // Não permitir remover o admin principal
    if (targetUserId === '1310948173916803076') {
        return message.reply('❌ Não é possível remover o administrador principal.');
    }

    try {
        const currentUsers = process.env.AUTHORIZED_USERS ? 
            process.env.AUTHORIZED_USERS.split(',').map(id => id.trim()) : [];
        
        if (!currentUsers.includes(targetUserId)) {
            return message.reply('❌ Este usuário não está na lista de autorizados.');
        }

        const updatedUsers = currentUsers.filter(id => id !== targetUserId);
        process.env.AUTHORIZED_USERS = updatedUsers.join(',');

        const targetUser = await client.users.fetch(targetUserId);
        
        const embed = new EmbedBuilder()
            .setColor('#ff0000')
            .setTitle('🚫 Usuário Removido')
            .setDescription(`${targetUser.username} não pode mais usar o bot.`)
            .addFields(
                { name: '👤 Usuário', value: `<@${targetUserId}>`, inline: true },
                { name: '🆔 ID', value: targetUserId, inline: true }
            )
            .setTimestamp();

        await message.reply({ embeds: [embed] });
        logger.info('Usuário removido', { removedBy: message.author.id, removedUser: targetUserId });

    } catch (error) {
        await message.reply('❌ Erro ao remover usuário.');
    }
}

async function handleListUsers(message) {
    // Só usuários autorizados podem ver a lista
    if (!canUseBot(message)) {
        return message.reply('❌ Você não tem permissão para usar este comando.');
    }

    try {
        const authorizedUsers = process.env.AUTHORIZED_USERS ? 
            process.env.AUTHORIZED_USERS.split(',').map(id => id.trim()) : [];

        if (authorizedUsers.length === 0) {
            return message.reply('📋 Nenhum usuário autorizado encontrado.');
        }

        const embed = new EmbedBuilder()
            .setColor('#0099ff')
            .setTitle('👥 Usuários Autorizados')
            .setDescription('Lista de usuários que podem usar o bot:')
            .setTimestamp();

        for (let i = 0; i < authorizedUsers.length; i++) {
            try {
                const user = await client.users.fetch(authorizedUsers[i]);
                const isAdmin = authorizedUsers[i] === '1310948173916803076';
                embed.addFields({
                    name: `${isAdmin ? '👑' : '👤'} ${user.username}`,
                    value: `ID: ${authorizedUsers[i]}${isAdmin ? ' (Admin Principal)' : ''}`,
                    inline: true
                });
            } catch (error) {
                embed.addFields({
                    name: '❓ Usuário Desconhecido',
                    value: `ID: ${authorizedUsers[i]}`,
                    inline: true
                });
            }
        }

        await message.reply({ embeds: [embed] });

    } catch (error) {
        await message.reply('❌ Erro ao listar usuários.');
    }
}

async function handleSetActivity(message, activityText) {
    // Só o admin principal pode alterar a atividade
    if (message.author.id !== '1310948173916803076') {
        return message.reply('❌ Apenas o administrador principal pode alterar a atividade do bot.');
    }

    if (!activityText) {
        return message.reply('❌ Use: `!setactivity <nome do jogo/atividade>`');
    }

    try {
        // Definir nova atividade
        client.user.setActivity(activityText, { 
            type: ActivityType.Playing 
        });

        // Atualizar variável de ambiente (temporário)
        process.env.BOT_ACTIVITY = activityText;

        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle('🎮 Atividade Alterada')
            .setDescription(`Bot agora está jogando: **${activityText}**`)
            .addFields(
                { name: '🎯 Nova Atividade', value: activityText, inline: true },
                { name: '⚙️ Alterado por', value: `<@${message.author.id}>`, inline: true }
            )
            .setTimestamp();

        await message.reply({ embeds: [embed] });
        logger.info('Atividade do bot alterada', { newActivity: activityText, changedBy: message.author.id });

    } catch (error) {
        await message.reply('❌ Erro ao alterar atividade do bot.');
        logger.error('Erro ao alterar atividade', error);
    }
}

async function handleCreateVMDirect(message, timeStr, username, password) {
    // Validar parâmetros
    const duration = parseInt(timeStr);
    if (isNaN(duration) || duration < 1 || duration > 168) { // máximo 1 semana
        return message.reply('❌ Tempo inválido! Use entre 1 e 168 horas. Exemplo: `!criarvm 6 admin MinhaSenh@123`');
    }

    if (!username || username.length < 3) {
        return message.reply('❌ Nome de usuário deve ter pelo menos 3 caracteres!');
    }

    if (!password || password.length < 8) {
        return message.reply('❌ Senha deve ter pelo menos 8 caracteres!');
    }

    // Validar senha (Azure exige complexidade)
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;
    if (!passwordRegex.test(password)) {
        return message.reply('❌ Senha deve conter: maiúscula, minúscula, número e símbolo (@$!%*?&)');
    }

    const userId = message.author.id;

    // Mostrar status de criação
    const statusEmbed = new EmbedBuilder()
        .setColor('#ffaa00')
        .setTitle('🔄 Criando VM Ultra Potente...')
        .setDescription('⏳ Procurando a VM mais potente disponível...')
        .addFields(
            { name: '⏰ Duração', value: `${duration} horas`, inline: true },
            { name: '👤 Usuário', value: username, inline: true },
            { name: '🔐 Senha', value: '||Configurada||', inline: true }
        )
        .setTimestamp();

    const statusMessage = await message.reply({ embeds: [statusEmbed] });

    try {
        // Criar VM com credenciais personalizadas
        const result = await vmManager.createVMCustom(userId, duration, username, password);
        
        if (result.success) {
            const successEmbed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('🚀 VM ULTRA POTENTE CRIADA!')
                .setDescription(`✅ **VM criada com máxima performance!**\n\n🔗 **Para conectar via RDP:**\n\`\`\`\nIP: ${result.publicIP}\nUsuário: ${username}\nSenha: ${password}\n\`\`\``)
                .addFields(
                    { name: '🖥️ Nome da VM', value: result.vmName, inline: true },
                    { name: '⚡ Especificações', value: result.vmSpecs, inline: true },
                    { name: '💾 Tamanho', value: result.vmSize, inline: true },
                    { name: '🌍 IP Público', value: `**${result.publicIP}**`, inline: true },
                    { name: '⏰ Expira em', value: `${duration} horas`, inline: true },
                    { name: '📍 Região', value: process.env.AZURE_LOCATION, inline: true },
                    { name: '💿 Disco', value: 'SSD Premium 256GB', inline: true },
                    { name: '🔧 Status', value: 'Configurando...', inline: true },
                    { name: '⚠️ Importante', value: 'Aguarde 3-5 min para VM ficar pronta', inline: true }
                )
                .setFooter({ text: `VM será deletada automaticamente em ${duration}h` })
                .setTimestamp();

            await statusMessage.edit({ embeds: [successEmbed] });

            // Enviar informações de conexão em DM (mais seguro)
            try {
                const dmEmbed = new EmbedBuilder()
                    .setColor('#0099ff')
                    .setTitle('🔐 Dados de Conexão da VM')
                    .setDescription('**Informações para conexão RDP:**')
                    .addFields(
                        { name: '🌍 IP', value: result.publicIP, inline: false },
                        { name: '👤 Usuário', value: username, inline: false },
                        { name: '🔑 Senha', value: password, inline: false },
                        { name: '🖥️ VM', value: result.vmName, inline: false }
                    )
                    .setFooter({ text: 'Mantenha essas informações seguras!' });

                await message.author.send({ embeds: [dmEmbed] });
                
                // Confirmar envio da DM
                setTimeout(async () => {
                    const dmConfirm = new EmbedBuilder()
                        .setColor('#00aa00')
                        .setDescription('✅ Dados de conexão enviados na sua DM!')
                        .setTimestamp();
                    
                    await message.channel.send({ embeds: [dmConfirm] });
                }, 2000);

            } catch (dmError) {
                console.log('Não foi possível enviar DM, dados já estão na mensagem principal');
            }

        } else {
            const errorEmbed = new EmbedBuilder()
                .setColor('#ff0000')
                .setTitle('❌ Erro ao Criar VM')
                .setDescription(`**Erro:** ${result.error}`)
                .addFields(
                    { name: '💡 Possíveis soluções:', value: '• Verifique se há cota disponível\n• Tente novamente em alguns minutos\n• Use o comando `!help` para mais opções' }
                )
                .setTimestamp();

            await statusMessage.edit({ embeds: [errorEmbed] });
        }

    } catch (error) {
        console.error('Erro ao criar VM:', error);
        
        const errorEmbed = new EmbedBuilder()
            .setColor('#ff0000')
            .setTitle('❌ Erro Interno')
            .setDescription('Erro interno ao criar VM. Tente novamente.')
            .setTimestamp();

        await statusMessage.edit({ embeds: [errorEmbed] });
    }
}

async function handleCreateVM(message) {
    const embed = new EmbedBuilder()
        .setColor('#0099ff')
        .setTitle('🖥️ Criar Nova VM')
        .setDescription('Selecione o tempo de duração da VM:')
        .addFields(
            { name: '⏰ Opções Disponíveis', value: 'Clique em um dos botões abaixo' }
        )
        .setTimestamp();

    const row = new ActionRowBuilder()
        .addComponents(
            new ButtonBuilder()
                .setCustomId('vm_1h')
                .setLabel('1 Hora')
                .setStyle(ButtonStyle.Primary)
                .setEmoji('⏰'),
            new ButtonBuilder()
                .setCustomId('vm_6h')
                .setLabel('6 Horas')
                .setStyle(ButtonStyle.Primary)
                .setEmoji('⏰'),
            new ButtonBuilder()
                .setCustomId('vm_12h')
                .setLabel('12 Horas')
                .setStyle(ButtonStyle.Primary)
                .setEmoji('⏰'),
            new ButtonBuilder()
                .setCustomId('vm_24h')
                .setLabel('24 Horas')
                .setStyle(ButtonStyle.Success)
                .setEmoji('⏰')
        );

    const row2 = new ActionRowBuilder()
        .addComponents(
            new ButtonBuilder()
                .setCustomId('vm_gpu_6h')
                .setLabel('6h GPU Gaming')
                .setStyle(ButtonStyle.Danger)
                .setEmoji('🎮'),
            new ButtonBuilder()
                .setCustomId('vm_custom')
                .setLabel('Personalizado')
                .setStyle(ButtonStyle.Secondary)
                .setEmoji('⚙️')
        );

    await message.reply({ embeds: [embed], components: [row, row2] });
}

async function handleListVMs(message) {
    try {
        const vms = await database.getAllActiveVMs();
        
        if (vms.length === 0) {
            const embed = new EmbedBuilder()
                .setColor('#ff9900')
                .setTitle('📋 Lista de VMs')
                .setDescription('Nenhuma VM ativa encontrada.')
                .setTimestamp();
            
            return message.reply({ embeds: [embed] });
        }

        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle('📋 VMs Ativas')
            .setTimestamp();

        vms.forEach((vm, index) => {
            const timeLeft = Math.ceil((new Date(vm.expiresAt) - new Date()) / (1000 * 60 * 60));
            embed.addFields({
                name: `🖥️ ${vm.vmName}`,
                value: `**Cliente:** <@${vm.userId}>\\n**Specs:** ${vm.vmSpecs || 'VM Padrão'}\\n**IP:** ${vm.publicIP || 'Obtendo...'}\\n**Expira em:** ${timeLeft}h\\n**Status:** ${vm.status}`,
                inline: true
            });
        });

        await message.reply({ embeds: [embed] });
    } catch (error) {
        console.error('Erro ao listar VMs:', error);
        await message.reply('❌ Erro ao listar VMs. Tente novamente.');
    }
}

async function handleDeleteVM(message, vmName) {
    if (!vmName) {
        return message.reply('❌ Use: `!deletarvm <nome_da_vm>`');
    }

    try {
        const result = await vmManager.deleteVM(vmName);
        
        if (result.success) {
            const embed = new EmbedBuilder()
                .setColor('#ff0000')
                .setTitle('🗑️ VM Deletada')
                .setDescription(`VM **${vmName}** foi deletada com sucesso!`)
                .setTimestamp();
            
            await message.reply({ embeds: [embed] });
        } else {
            await message.reply(`❌ Erro ao deletar VM: ${result.error}`);
        }
    } catch (error) {
        console.error('Erro ao deletar VM:', error);
        await message.reply('❌ Erro interno ao deletar VM.');
    }
}

async function handleVMStatus(message, vmName) {
    if (!vmName) {
        return message.reply('❌ Use: `!statusvm <nome_da_vm>`');
    }

    try {
        const status = await vmManager.getVMStatus(vmName);
        
        const embed = new EmbedBuilder()
            .setColor('#0099ff')
            .setTitle(`🖥️ Status da VM: ${vmName}`)
            .addFields(
                { name: 'Status', value: status.powerState || 'Desconhecido', inline: true },
                { name: 'IP Público', value: status.publicIP || 'Não disponível', inline: true },
                { name: 'Localização', value: status.location || 'N/A', inline: true }
            )
            .setTimestamp();

        await message.reply({ embeds: [embed] });
    } catch (error) {
        console.error('Erro ao obter status:', error);
        await message.reply('❌ Erro ao obter status da VM.');
    }
}

async function handleHelp(message) {
    const embed = new EmbedBuilder()
        .setColor('#9932cc')
        .setTitle('🤖 Comandos do Bot Azure VM')
        .setDescription('Lista de comandos disponíveis:')
        .addFields(
            { name: '🖥️ Comandos de VM', value: '\u200B', inline: false },
            { name: '!criarvm', value: 'Criar VM com interface de botões', inline: false },
            { name: '!criarvm <horas> <usuário> <senha>', value: 'Criar VM diretamente (ex: !criarvm 6 admin MinhaSenh@123)', inline: false },
            { name: '!listarvm', value: 'Listar todas as VMs ativas', inline: false },
            { name: '!deletarvm <nome>', value: 'Deletar uma VM específica', inline: false },
            { name: '!statusvm <nome>', value: 'Ver status de uma VM', inline: false },
            { name: '\u200B', value: '\u200B', inline: false },
            { name: '👥 Comandos de Usuários', value: '\u200B', inline: false },
            { name: '!adduser <@usuário>', value: 'Adicionar usuário autorizado (só admin)', inline: false },
            { name: '!removeuser <@usuário>', value: 'Remover usuário autorizado (só admin)', inline: false },
            { name: '!listusers', value: 'Listar usuários autorizados', inline: false },
            { name: '!setactivity <jogo>', value: 'Alterar atividade do bot (só admin)', inline: false },
            { name: '\u200B', value: '\u200B', inline: false },
            { name: '!help', value: 'Mostrar esta mensagem de ajuda', inline: false }
        )
        .setFooter({ text: 'Bot Azure VM Manager' })
        .setTimestamp();

    await message.reply({ embeds: [embed] });
}

// Manipular interações de botões
client.on('interactionCreate', async (interaction) => {
    if (!interaction.isButton()) return;

    // Verificar permissões também para botões
    if (!canUseBot(interaction)) {
        await interaction.reply({ 
            content: '❌ Você não tem permissão para usar este bot.', 
            ephemeral: true 
        });
        return;
    }

    const userId = interaction.user.id;
    const customId = interaction.customId;

    if (customId.startsWith('vm_')) {
        await interaction.deferReply();
        
        let duration;
        let requestGPU = false;
        
        switch (customId) {
            case 'vm_1h':
                duration = 1;
                break;
            case 'vm_6h':
                duration = 6;
                break;
            case 'vm_12h':
                duration = 12;
                break;
            case 'vm_24h':
                duration = 24;
                break;
            case 'vm_gpu_6h':
                duration = 6;
                requestGPU = true;
                break;
            case 'vm_custom':
                await interaction.editReply('⚙️ Para tempo personalizado, use: `!criarvm <horas>`');
                return;
        }

        try {
            const result = await vmManager.createVM(userId, duration, requestGPU);
            
            if (result.success) {
                const embed = new EmbedBuilder()
                    .setColor('#00ff00')
                    .setTitle('✅ VM ULTRA POTENTE Criada!')
                    .addFields(
                        { name: '🖥️ Nome da VM', value: result.vmName, inline: true },
                        { name: '⚡ Especificações', value: result.vmSpecs, inline: true },
                        { name: '⏰ Duração', value: `${duration} horas`, inline: true },
                        { name: '🌍 IP Público', value: result.publicIP || 'Obtendo...', inline: true },
                        { name: '👤 Usuário', value: `admin`, inline: true },
                        { name: '🔑 Senha', value: `||${result.password}||`, inline: true },
                        { name: '💾 Tamanho VM', value: result.vmSize, inline: true },
                        { name: '📍 Localização', value: process.env.AZURE_LOCATION, inline: true },
                        { name: '💿 Disco', value: 'SSD Premium 256GB', inline: true }
                    )
                    .setDescription(`🚀 **VM com máxima performance criada!**\\n\\n${requestGPU ? '🎮 **VM com GPU para Gaming/IA**' : '💪 **VM otimizada para máxima performance**'}\\n\\nSua VM está sendo configurada. Aguarde alguns minutos para estar totalmente disponível.`)
                    .setTimestamp();

                await interaction.editReply({ embeds: [embed] });
            } else {
                await interaction.editReply(`❌ Erro ao criar VM: ${result.error}`);
            }
        } catch (error) {
            console.error('Erro ao criar VM:', error);
            await interaction.editReply('❌ Erro interno ao criar VM.');
        }
    }
});

client.login(process.env.DISCORD_TOKEN);