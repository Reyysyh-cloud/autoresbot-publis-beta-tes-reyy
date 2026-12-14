import { removeUser, getUser, isUserPlaying } from '../../database/temporary_db/tebak pemain bola.js';
import { addUser, updateUser, deleteUser, findUser } from '../../lib/users.js';
import mess from '../../strings.js';

function rapikanJawaban(teks) {
  return String(teks || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

async function process(sock, messageInfo) {
  const { remoteJid, fullText, message, senderLid } = messageInfo;

  if (isUserPlaying(remoteJid)) {
    const data = getUser(remoteJid);
    if (!data) return true;

    const jawabanPemain = rapikanJawaban(fullText);

    if (jawabanPemain.includes('nyerah')) {
      if (data && data.timer) {
        clearTimeout(data.timer);
      }
      removeUser(remoteJid);

      if (mess.game_handler.menyerah) {
        const messageWarning = mess.game_handler.menyerah
          .replace('@answer', data.answer)
          .replace('@command', '.tebakpemainbola');

        await sock.sendMessage(
          remoteJid,
          { text: messageWarning },
          { quoted: message },
        );
      }
      return false;
    }

    if (jawabanPemain === rapikanJawaban(data.answer)) {
      const hadiah = data.hadiah || 10;
      const user = await findUser(senderLid, 'tebak pemain bola game');

      if (user) {
        const [docId, userData] = user;
        await updateUser(senderLid, { money: (userData.money || 0) + hadiah });
      }

      if (data && data.timer) {
        clearTimeout(data.timer);
      }

      removeUser(remoteJid);

      // Menggunakan pesan umum atau spesifik jika ada di strings.js
      const messageNotif = (mess.game_handler.tebak_pemain_bola || '🎉 Selamat! Tebakan Anda benar. Anda mendapatkan @hadiah Money.').replace('@hadiah', hadiah);

      await sock.sendMessage(
        remoteJid,
        { text: messageNotif },
        { quoted: message },
      );
      return false;
    }
  }

  return true;
}

export const name = 'Tebak Pemain Bola';
export const priority = 10;
export { process };
