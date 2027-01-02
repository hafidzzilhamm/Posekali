import { site } from "@/config/site";
import { SHARE_DAYS } from "@/features/share/limits";
import type { Locale } from "@/i18n/translate";

/** A paragraph, or a list of points. Kept out of i18n/id.ts so that other pages don't download it. */
export type Section = { title: string; body: (string | string[])[] };
type Legal = Record<Locale, Section[]>;

/** Change this whenever the meaning of a text below changes. */
export const LEGAL_DATE = "2027-01-02";

const contact = process.env.CONTACT_EMAIL;
const name = site.name;

export const privacy: Legal = {
  id: [
    {
      title: "Singkatnya",
      body: [
        [
          "Foto kamu tetap di browser sampai kamu sendiri yang menyimpannya ke akun atau membuat kode QR.",
          "Tidak ada iklan, pelacak, atau penjualan data.",
          "Kamu bisa menghapus strip, link, dan akun kapan saja.",
        ],
      ],
    },
    {
      title: "Kalau kamu tidak punya akun",
      body: [
        "Foto, editan, tema favorit, dan frame buatan kamu disimpan di browser kamu sendiri, tidak dikirim ke kami. Kamera baru menyala setelah kamu mengizinkannya, dan videonya tidak direkam.",
        "Seperti situs lain, server kami mencatat data teknis waktu halaman dibuka, misalnya alamat IP, jenis browser, dan jam akses. Catatan ini dipakai untuk menjaga situs tetap jalan dan aman.",
      ],
    },
    {
      title: "Kalau kamu punya akun",
      body: [
        "Data yang kami simpan:",
        [
          "Nama dan email kamu, untuk masuk dan mengirim email konfirmasi atau ganti kata sandi.",
          "Kata sandi dalam bentuk teracak, jadi kami tidak bisa membacanya.",
          "Alamat IP dan jenis browser waktu kamu masuk, untuk keamanan akun.",
          "Strip yang kamu simpan, lengkap dengan foto dan editannya. Info lokasi di foto dibuang sebelum diunggah.",
          "Strip yang kamu buatkan kode QR.",
        ],
        "Mengunduh atau membagikan strip lewat tombol Bagikan tidak mengunggah apa pun ke kami.",
      ],
    },
    {
      title: "Siapa yang bisa melihat",
      body: [
        "Strip tersimpan cuma bisa dibuka dari akun kamu. Strip dengan kode QR bisa dibuka siapa saja yang punya link-nya.",
        `Pengelola ${name} bisa mengakses tempat penyimpanan datanya, tapi hanya membukanya kalau perlu untuk memperbaiki masalah, menangani laporan, atau memenuhi kewajiban hukum.`,
        "Kami memakai dua layanan untuk menjalankan situs ini: Supabase untuk akun dan penyimpanan, dan Vercel untuk server situs. Server mereka bisa berada di luar Indonesia.",
      ],
    },
    {
      title: "Berapa lama disimpan",
      body: [
        [
          `Strip dengan kode QR: link-nya mati setelah ${SHARE_DAYS} hari, lalu filenya dihapus otomatis, biasanya dalam sehari.`,
          "Strip tersimpan: sampai kamu menghapusnya.",
          "Akun: sampai kamu menghapusnya di Pengaturan. Nama, email, strip, dan link kamu ikut terhapus.",
          "Catatan teknis dan salinan cadangan dihapus mengikuti jadwal Supabase dan Vercel.",
        ],
      ],
    },
    {
      title: "Cookie",
      body: ["Cuma ada cookie untuk mengingat bahasa dan menjaga kamu tetap masuk ke akun."],
    },
    {
      title: "Hak kamu",
      body: [
        "Kamu berhak melihat, memperbaiki, dan menghapus data pribadi kamu. Nama bisa diganti dan akun bisa dihapus langsung di Pengaturan.",
        "Kalau kamu belum 18 tahun, minta izin orang tua atau wali sebelum membuat akun.",
        ...(contact ? [`Ada pertanyaan atau permintaan soal data kamu? Tulis ke ${contact}.`] : []),
      ],
    },
    {
      title: "Kalau kebijakan ini berubah",
      body: ["Versi terbaru selalu ada di halaman ini, dan tanggal di atas ikut diganti."],
    },
  ],
  en: [
    {
      title: "In short",
      body: [
        [
          "Your photos stay in your browser until you choose to save them to your account or make a QR code.",
          "There are no ads or trackers, and we don't sell data.",
          "You can delete strips, links, and your account at any time.",
        ],
      ],
    },
    {
      title: "Without an account",
      body: [
        "Your photos, edits, favorite styles, and saved frames are kept in your own browser and aren't sent to us. The camera only turns on after you allow it, and the video isn't recorded.",
        "Like other sites, our servers log technical data when a page is opened, such as the IP address, browser type, and time. We use these logs to keep the site working and safe.",
      ],
    },
    {
      title: "With an account",
      body: [
        "What we store:",
        [
          "Your name and email, to log you in and to send confirmation and password emails.",
          "Your password in scrambled form, so we can't read it.",
          "The IP address and browser type you log in with, to keep the account safe.",
          "Strips you save, with their photos and edits. Location data is removed from photos before they are uploaded.",
          "Strips you make a QR code for.",
        ],
        "Downloading a strip or using the Share button doesn't upload anything to us.",
      ],
    },
    {
      title: "Who can see it",
      body: [
        "Saved strips can only be opened from your account. A strip with a QR code can be opened by anyone who has its link.",
        `The people who run ${name} can reach the place where data is stored, but only open it when that is needed to fix a problem, handle a report, or meet a legal duty.`,
        "We use two services to run this site: Supabase for accounts and storage, and Vercel for the site's servers. Their servers may be outside Indonesia.",
      ],
    },
    {
      title: "How long we keep it",
      body: [
        [
          `Strips with a QR code: the link ends after ${SHARE_DAYS} days, then the file is deleted automatically, usually within a day.`,
          "Saved strips: until you delete them.",
          "Your account: until you delete it in Settings. Your name, email, strips, and links are deleted with it.",
          "Technical logs and backups are deleted on Supabase's and Vercel's own schedules.",
        ],
      ],
    },
    {
      title: "Cookies",
      body: ["The only cookies are the ones that remember your language and keep you logged in."],
    },
    {
      title: "Your rights",
      body: [
        "You have the right to see, correct, and delete your personal data. You can change your name and delete your account yourself in Settings.",
        "If you are under 18, ask a parent or guardian before you create an account.",
        ...(contact ? [`Questions or requests about your data? Write to ${contact}.`] : []),
      ],
    },
    {
      title: "If this policy changes",
      body: ["The latest version is always on this page, and the date at the top changes with it."],
    },
  ],
};

export const terms: Legal = {
  id: [
    {
      title: "Memakai situs ini",
      body: [
        `Foto dan edit di ${name} gratis tanpa akun. Kamu perlu akun gratis untuk mengunduh, menyimpan, dan membagikan strip. Dengan memakai situs ini, kamu menyetujui syarat di halaman ini.`,
        "Kalau kamu belum 18 tahun, minta izin orang tua atau wali dulu.",
      ],
    },
    {
      title: "Foto kamu tetap milik kamu",
      body: [
        "Kami tidak mengambil hak apa pun atas foto dan strip kamu. Kalau kamu menyimpan strip atau membuat kode QR, kamu mengizinkan kami menyimpan dan menampilkannya hanya supaya fitur itu jalan.",
        "Pastikan kamu boleh memakai fotonya, dan minta izin orang di dalam foto sebelum membagikannya.",
      ],
    },
    {
      title: "Yang tidak boleh",
      body: [
        [
          "Menyimpan atau membagikan hal yang melanggar hukum, termasuk konten seksual yang melibatkan anak.",
          "Membagikan konten untuk mengancam, mempermalukan, atau menipu orang lain.",
          "Memakai foto orang lain tanpa izin untuk berpura-pura jadi mereka.",
          "Mencoba membobol, membebani, atau merusak situs ini.",
        ],
        "Kami bisa menghapus konten atau akun yang melanggar.",
      ],
    },
    {
      title: "Akun kamu",
      body: [
        "Pakai email yang benar dan jaga kata sandinya. Kalau lupa kata sandi, kami cuma bisa mengirim link ke email itu. Kamu bisa menghapus akun kapan saja di Pengaturan.",
      ],
    },
    {
      title: "Simpan salinan sendiri",
      body: [
        "Strip yang belum disimpan ke akun bisa hilang kalau data browser dihapus. Unduh strip yang penting buat kamu.",
        "Situs ini disediakan apa adanya. Kami berusaha supaya semuanya jalan, tapi tidak bisa menjamin situs ini selalu bisa dibuka atau bebas dari kesalahan. Sejauh diizinkan hukum, kami tidak menanggung kerugian karena foto hilang atau situs tidak bisa dipakai.",
      ],
    },
    {
      title: "Perubahan dan hukum yang berlaku",
      body: [
        "Fitur dan syarat ini bisa berubah. Versi terbaru selalu ada di halaman ini, dan tanggal di atas ikut diganti. Syarat ini mengikuti hukum Indonesia.",
        ...(contact ? [`Ada pertanyaan, atau mau melaporkan konten? Tulis ke ${contact}.`] : []),
      ],
    },
  ],
  en: [
    {
      title: "Using this site",
      body: [
        `Taking and editing photos on ${name} is free and needs no account. You need a free account to download, save, and share strips. By using the site, you agree to the terms on this page.`,
        "If you are under 18, ask a parent or guardian first.",
      ],
    },
    {
      title: "Your photos stay yours",
      body: [
        "We don't claim any rights to your photos and strips. When you save a strip or make a QR code, you allow us to store and show it only so that the feature works.",
        "Make sure you are allowed to use the photos, and ask the people in them before you share.",
      ],
    },
    {
      title: "What isn't allowed",
      body: [
        [
          "Saving or sharing anything illegal, including sexual content that involves children.",
          "Sharing content to threaten, humiliate, or deceive others.",
          "Using someone's photo without permission to pretend to be them.",
          "Trying to break into, overload, or damage this site.",
        ],
        "We may delete content or accounts that break these rules.",
      ],
    },
    {
      title: "Your account",
      body: [
        "Use a correct email address and keep your password safe. If you forget it, all we can do is send a link to that address. You can delete your account at any time in Settings.",
      ],
    },
    {
      title: "Keep your own copy",
      body: [
        "A strip you haven't saved to your account can be lost when browser data is cleared. Download the strips that matter to you.",
        "The site is provided as is. We try to keep everything working, but we can't promise that the site is always available or free of errors. As far as the law allows, we aren't liable for losses from missing photos or from the site being unavailable.",
      ],
    },
    {
      title: "Changes and applicable law",
      body: [
        "Features and these terms can change. The latest version is always on this page, and the date at the top changes with it. Indonesian law applies to these terms.",
        ...(contact ? [`Questions, or something to report? Write to ${contact}.`] : []),
      ],
    },
  ],
};
