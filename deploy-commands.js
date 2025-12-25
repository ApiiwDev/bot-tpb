// deploy-commands.js

const { REST, Routes } = require('discord.js');
require('dotenv').config(); // Untuk mengambil data dari .env

// Pastikan path-nya benar sesuai struktur folder Anda
const { Command } = require('./src/commands/Command'); 

// Kita buat instance 'Command' hanya untuk mengambil definisinya
// Kita kirim 'null' karena kita tidak perlu 'client' untuk ini
const commandHandler = new Command(null); 

// Ambil definisi command dari class Anda
const commands = commandHandler.getCommandDefinitions();

// Ambil variabel dari file .env
const token = process.env.DISCORD_TOKEN;
const clientId = process.env.CLIENT_ID; 
const guildId = process.env.GUILD_ID;   

// Cek apakah variabel penting ada
if (!token || !clientId || !guildId) {
    console.error('Error: DISCORD_TOKEN, CLIENT_ID, atau GUILD_ID tidak ditemukan di file .env');
    process.exit(1); // Hentikan skrip
}

const rest = new REST({ version: '10' }).setToken(token);

(async () => {
    try {
        console.log(`Mulai mendaftarkan ${commands.length} application (/) commands.`);

        // Deploy command ke satu server (guild)
        // Ini instan dan bagus untuk testing
        const data = await rest.put(
            Routes.applicationGuildCommands(clientId, guildId),
            { body: commands },
        );

        console.log(`Sukses mendaftarkan ${data.length} application (/) commands.`);
    } catch (error) {
        console.error(error);
    }
})();