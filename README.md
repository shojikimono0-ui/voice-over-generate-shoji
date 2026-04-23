# Generate Suara (Text-to-Speech)

Web sederhana untuk generate suara dari teks. Berjalan 100% di browser memakai [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API) — tidak butuh server, tidak butuh API key.

## Fitur

- Input teks bebas
- Pilih suara (voice) yang tersedia di browser / OS
- Filter berdasarkan bahasa (termasuk Bahasa Indonesia jika didukung)
- Kontrol **kecepatan**, **pitch**, dan **volume**
- Tombol Putar / Jeda / Lanjut / Stop
- Shortcut `Ctrl` / `Cmd` + `Enter` untuk langsung memutar

## Cara Menjalankan

Cukup buka `index.html` di browser modern (Chrome, Edge, Safari, Firefox). Tidak perlu build step.

Atau jalankan server statis lokal:

```bash
# Python 3
python3 -m http.server 8000

# Node (npx)
npx serve .
```

Lalu buka <http://localhost:8000>.

## Struktur

- `index.html` — markup UI
- `styles.css` — styling (dark theme)
- `script.js` — logika Web Speech API

## Catatan

- Daftar suara yang muncul tergantung pada browser dan sistem operasi Anda.
- Di beberapa browser, voice belum tersedia langsung saat halaman dimuat — skrip ini menunggu event `voiceschanged` dan merefresh daftar.
- Jika Bahasa Indonesia tidak muncul, coba update browser/OS atau instal language pack TTS.
