const { Client, Events, GatewayIntentBits } = require('discord.js');
require('dotenv').config();

const { Command } = require('./src/commands/Command');

const token = process.env.DISCORD_TOKEN;

const client = new Client({ 
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages, 
        GatewayIntentBits.MessageContent
    ] 
});

const commandHandler = new Command(client);

client.once(Events.ClientReady, c => {
    console.log(`Ready! Logged in as ${c.user.tag}`);
});

commandHandler.setupInteractionListener();

client.login(token);