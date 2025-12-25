const { Events, SlashCommandBuilder } = require('discord.js');
const fs = require('fs');
const fsPromises = require('fs').promises; // Untuk operasi file async
const path = require('path');

class Command {
    constructor(client){
        this.client = client;
    }

    /**
     * @private
     * Method internal untuk logika /absen
     * Dipanggil oleh setupInteractionListener()
     */
    async handleAbsen(interaction) {
        // Ambil data dari opsi yang diinput user
        const nama = interaction.options.getString('nama');
        const nim = interaction.options.getString('nim');
        const user = interaction.user;

        const filePathMahasiswa = path.join(__dirname, '..', 'utils', 'mahasiswa.json');

        const dataAbsen = {
            id: user.id,
            username: user.tag,
            nama: nama,
            nim: nim,
            timestamp: new Date().toISOString() // Waktu absen
        };

        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0'); // Bulan dari 0-11
        const dd = String(today.getDate()).padStart(2, '0');
        const tanggalString = `${yyyy}-${mm}-${dd}`;
        
        const namaFile = `absensi-${tanggalString}.json`;

        const filePathAbsen = path.join(__dirname, '..', 'utils', namaFile);

        try {

            if (!fs.existsSync(filePathMahasiswa)) {
                console.error('CRITICAL: File utils/mahasiswa.json tidak ditemukan.');
                await interaction.reply({ content: 'Error: File data mahasiswa tidak ditemukan.', ephemeral: true });
                return;
            }

            const mahasiswaFileContent = await fsPromises.readFile(filePathMahasiswa, 'utf8');
            const dataMahasiswa = JSON.parse(mahasiswaFileContent);

            const mahasiswaValid = dataMahasiswa.find(mhs => mhs.nim === nim);

            if (!mahasiswaValid) {
                // Jika NIM tidak ditemukan
                await interaction.reply({
                    content: `⚠️ **Gagal!**\nNIM \`${nim}\` tidak terdaftar dalam sistem.`,
                    ephemeral: true
                });
                return;
            }

            if (mahasiswaValid.nama.toLowerCase() !== nama.toLowerCase()) {
                // Jika NIM ada, tapi nama tidak cocok
                await interaction.reply({
                    content: `⚠️ **Gagal!**\nNIM \`${nim}\` terdaftar atas nama **${mahasiswaValid.nama}**, bukan ${nama}.`,
                    ephemeral: true
                });
                return;
            }

            let dataFileAbsen = [];
            if (fs.existsSync(filePathAbsen)) {
                const fileContent = await fsPromises.readFile(filePathAbsen, 'utf8');
                if (fileContent) {
                    dataFileAbsen = JSON.parse(fileContent);
                }
            }

            const userSudahAbsen = dataFileAbsen.find(entry => entry.id === user.id);

            if (userSudahAbsen) {
                await interaction.reply({
                    content: `⚠️ **Gagal!** Anda sudah melakukan absen hari ini pada pukul ${new Date(userSudahAbsen.timestamp).toLocaleTimeString('id-ID')}.\n\n` +
                             `Data tersimpan:\n` +
                             `**Nama:** ${userSudahAbsen.nama}\n` +
                             `**NIM:** ${userSudahAbsen.nim}`,
                    ephemeral: true 
                });
                return;
            }

            dataFileAbsen.push(dataAbsen);

            await fsPromises.writeFile(filePathAbsen, JSON.stringify(dataFileAbsen, null, 2), 'utf8');

            const replyContent = `✅ **Absen Berhasil Dicatat!**\n\n` +
                                 `**Nama:** ${nama}\n` +
                                 `**NIM:** ${nim}\n` +
                                 `Data Anda telah disimpan.`;

            await interaction.reply({ 
                content: replyContent, 
                ephemeral: true 
            });

        } catch (error) {
            console.error('Error saat menangani /absen dan simpan file:', error);
            await interaction.reply({ content: 'Gagal menyimpan absen, terjadi error pada file.', ephemeral: true });
        }
    }

    /**
     * Method "Router" utama untuk semua interaksi slash command
     * Anda panggil method ini di index.js
     */
    setupInteractionListener() {
        this.client.on(Events.InteractionCreate, async interaction => {
            // Hanya proses slash command
            if (!interaction.isChatInputCommand()) return;

            const { commandName } = interaction;

            try {
                // Ini adalah router manual Anda
                if (commandName === 'absen') {
                    await this.handleAbsen(interaction);
                }
                // else if (commandName === 'command_lain') {
                //     await this.handleCommandLain(interaction);
                // }
                else {
                    await interaction.reply({ content: 'Command tidak dikenal.', ephemeral: true });
                }

            } catch (error) {
                console.error(error);
                if (interaction.replied || interaction.deferred) {
                    await interaction.followUp({ content: 'Terjadi error!', ephemeral: true });
                } else {
                    await interaction.reply({ content: 'Terjadi error!', ephemeral: true });
                }
            }
        });
    }

    getCommandDefinitions() {
        const commands = [];

        // === Definisi Command /absen ===
        const absenCommand = new SlashCommandBuilder()
            .setName('absen')
            .setDescription('Mencatat absensi user.')
            .addStringOption(option =>
                option.setName('nama')
                    .setDescription('Nama lengkap Anda')
                    .setRequired(true))
            .addStringOption(option =>
                option.setName('nim')
                    .setDescription('Nomor Induk Mahasiswa (NIM) Anda')
                    .setRequired(true));
        
        commands.push(absenCommand.toJSON());

        // === Tambahkan command lain di sini ===
        // const pingCommand = new SlashCommandBuilder().setName('ping')...
        // commands.push(pingCommand.toJSON());

        return commands;
    }
}
module.exports = { Command }