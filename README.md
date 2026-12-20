# FlipPlay

FlipPlay adalah aplikasi web katalog hiburan digital untuk anime dan movie yang dibangun dengan arsitektur terpisah antara frontend (HTML, Tailwind CSS v4, Vanilla JavaScript) dan backend REST API (Laravel 12). Aplikasi ini menyediakan autentikasi berbasis JWT, pembatasan hak akses berbasis role, serta manajemen konten media beserta upload poster thumbnail melalui Creator Studio.

---

## Features

- **JWT Authentication:** Registrasi pengguna, login, verifikasi sesi (`/api/me`), dan logout dengan invalidasi token (JWT blacklist).
- **Role-Based Authorization:** Pemisahan hak akses antara `guest`, `user`, dan `creator` pada level API middleware (`jwt.auth`, `creator`) maupun navigasi dan Route Guard di frontend.
- **CRUD Media (Creator Studio):** Pembuatan, pembaruan, dan penghapusan data anime/movie oleh akun `creator`, lengkap dengan validasi kepemilikan (`creator_id`).
- **Poster Thumbnail Upload:** Upload gambar thumbnail (`JPG`, `JPEG`, `PNG`, `WEBP`, maks. 2 MB) ke disk `public` Laravel dengan preview poster rasio 2:3 di frontend serta penghapusan otomatis file lama saat media diubah atau dihapus.
- **Search & Filtering:** Pencarian judul secara real-time, filter tipe media (`All`, `Anime`, `Movie`), serta filter berdasarkan rating dan jumlah episode.
- **Request Validation & Error Handling:** Validasi input di backend (`FormRequest` / `Validator`) yang ditampilkan per field di frontend, penanganan status HTTP `401`/`403`/`422`, serta pengalihan otomatis ke halaman login saat token kedaluwarsa.
- **Responsive Design:** Antarmuka dark theme responsif untuk perangkat mobile, tablet, laptop, dan desktop, termasuk menu navigasi mobile, dropdown akun, serta dialog konfirmasi hapus.

---

## Tech Stack

| Layer          | Teknologi                                                                     |
| -------------- | ----------------------------------------------------------------------------- |
| Frontend       | HTML5, Tailwind CSS v4 (`@tailwindcss/cli`), Vanilla JavaScript (`Fetch API`) |
| Backend        | Laravel 12, PHP 8.2+                                                          |
| Database       | MySQL                                                                         |
| Authentication | JSON Web Token (`php-open-source-saver/jwt-auth`)                             |
| File Storage   | Laravel Filesystem (`public` disk & symbolic link `public/storage`)           |

---

## User Roles

| Fitur / Akses                                    | Guest |    User     | Creator |
| ------------------------------------------------ | :---: | :---------: | :-----: |
| Melihat katalog dan detail media                 |  Ya   |     Ya      |   Ya    |
| Pencarian dan filter media                       |  Ya   |     Ya      |   Ya    |
| Registrasi dan login                             |  Ya   |     Ya      |   Ya    |
| Melihat profil sesi (`/api/me`) & logout         | Tidak |     Ya      |   Ya    |
| Mengelola koleksi media pribadi (via API)        | Tidak |     Ya      |   Ya    |
| Melihat menu & mengakses halaman Creator Studio  | Tidak | Tidak (403) |   Ya    |
| Menambah, mengubah, dan menghapus media miliknya | Tidak | Tidak (403) |   Ya    |
| Upload dan mengganti poster thumbnail media      | Tidak | Tidak (403) |   Ya    |

> Setiap akun yang mendaftar melalui halaman registrasi secara otomatis ditetapkan memiliki role `user`.

---

## Project Structure

```text
flipplay/
├── backend-laravel/               # Backend REST API (Laravel 12)
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/       # AuthController, MediaController
│   │   │   ├── Middleware/        # CreatorMiddleware, JwtMiddleware
│   │   │   ├── Requests/          # StoreMediaRequest, UpdateMediaRequest
│   │   │   └── Resources/         # MediaResource, UserResource
│   │   └── Models/                # User, Media
│   ├── bootstrap/app.php          # Registrasi routing dan alias middleware
│   ├── config/                    # Konfigurasi auth, database, filesystems, jwt
│   ├── database/
│   │   ├── migrations/            # Skema tabel users, media, media_user, dll.
│   │   └── seeders/               # DatabaseSeeder
│   ├── routes/api.php             # Definisi seluruh endpoint REST API
│   └── .env.example               # Template konfigurasi environment
├── docs/
│   ├── FlipPlay-Modul-6.postman_collection.json  # Koleksi pengujian REST API Postman
│   └── screenshots/               # Dokumentasi screenshot antarmuka (.webp)
├── src/                           # Frontend (HTML, Tailwind CSS v4, Vanilla JS)
│   ├── index.html                 # Homepage & katalog media
│   ├── login.html                 # Halaman login
│   ├── register.html              # Halaman registrasi
│   ├── creator-studio.html        # Dashboard manajemen media Creator
│   ├── api.js                     # Helper Fetch API & penanganan token/error
│   ├── auth.js                    # Utilitas penyimpanan token & data pengguna
│   ├── navbar.js                  # Navigasi responsif & dropdown akun
│   ├── script.js                  # Render katalog, pencarian, dan filter
│   ├── login.js / register.js     # Logika form autentikasi
│   ├── creator-studio.js          # Route guard, CRUD media, preview & upload
│   ├── main.css                   # Konfigurasi tema Tailwind CSS v4
│   └── output.css                 # Hasil kompilasi Tailwind CSS
├── package.json                   # Dependensi Tailwind CSS CLI
└── README.md
```

---

## Installation & Configuration

### Prasyarat

- PHP >= 8.2 dan Composer
- Node.js dan npm
- MySQL Server

### 1. Clone Repository

```bash
git clone https://github.com/mrobi27/flipplay.git
cd flipplay
```

### 2. Instalasi Dependensi Frontend

Jalankan di root project untuk menginstal Tailwind CSS CLI:

```bash
npm install
```

### 3. Instalasi & Konfigurasi Backend Laravel

Masuk ke direktori `backend-laravel` dan instal dependensi PHP:

```bash
cd backend-laravel
composer install
```

Salin file template environment `.env.example` menjadi `.env`:

```bash
cp .env.example .env
```

Sesuaikan konfigurasi database dan URL aplikasi pada `.env` (mengacu pada `backend-laravel/.env.example`):

```env
APP_NAME=FlipPlay
APP_URL=http://127.0.0.1:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=flipplay
DB_USERNAME=root
DB_PASSWORD=

JWT_TTL=60
```

Generate application key dan JWT secret:

```bash
php artisan key:generate
php artisan jwt:secret
```

Buat database MySQL sesuai nama pada `DB_DATABASE`, lalu jalankan migrasi dan buat storage link untuk akses publik thumbnail:

```bash
php artisan migrate
php artisan storage:link
```

### 4. Panduan Akun Demo (User & Creator)

Aplikasi memisahkan pengujian untuk dua role utama, yaitu `user` dan `creator`. Repository ini tidak menyertakan kredensial pribadi sehingga akun demo disiapkan langsung pada lingkungan lokal:

- **Akun User:** Daftarkan akun baru melalui halaman Register (`src/register.html`) atau endpoint `POST /api/register` menggunakan email lokal dan password minimal 8 karakter (misalnya `user@example.com`). Setiap akun hasil registrasi otomatis memiliki role `user`.
- **Akun Creator:** Daftarkan satu akun terpisah melalui halaman Register (misalnya `creator@example.com`), lalu ubah kolom `role` akun tersebut menjadi `creator` melalui `php artisan tinker`:

```bash
php artisan tinker
```

```php
$user = App\Models\User::where('email', 'creator@example.com')->first();
$user->role = 'creator';
$user->save();
```

> Gunakan kredensial lokal khusus pengujian dan jangan menyimpan password pribadi maupun token JWT aktif di dalam repository.

---

## Running the Application

### 1. Menjalankan Backend Laravel

Dari direktori `backend-laravel`:

```bash
php artisan serve
```

Server API berjalan secara default di `http://127.0.0.1:8000` (base URL API: `http://127.0.0.1:8000/api`, sesuai konstanta `API_BASE_URL` pada `src/api.js`).

### 2. Kompilasi Tailwind CSS

Dari root project (`flipplay`), jalankan perintah berikut untuk kompilasi satu kali:

```bash
npx @tailwindcss/cli -i ./src/main.css -o ./src/output.css
```

Atau gunakan mode watch selama pengembangan:

```bash
npx @tailwindcss/cli -i ./src/main.css -o ./src/output.css --watch
```

### 3. Menjalankan Frontend

Buka folder project menggunakan local static server (misalnya VS Code Live Server) lalu akses `src/index.html` melalui browser, contoh:

```text
http://127.0.0.1:5500/src/index.html
```

---

## API Endpoints

Seluruh endpoint berikut menggunakan prefix `/api` (didefinisikan di `backend-laravel/routes/api.php`). Endpoint terproteksi memerlukan header `Authorization: Bearer <token>`.

| Method          | Endpoint                           | Fungsi                                                                          | Hak Akses                         |
| --------------- | ---------------------------------- | ------------------------------------------------------------------------------- | --------------------------------- |
| `POST`          | `/api/register`                    | Mendaftarkan akun baru (role default `user`)                                    | Public                            |
| `POST`          | `/api/login`                       | Autentikasi pengguna dan menerbitkan JWT                                        | Public                            |
| `GET`           | `/api/me`                          | Mengambil data profil pengguna yang sedang login                                | Authenticated (`User`, `Creator`) |
| `POST`          | `/api/logout`                      | Mengakhiri sesi dan menginvalidasi JWT                                          | Authenticated (`User`, `Creator`) |
| `GET`           | `/api/media`                       | Menampilkan daftar katalog media (mendukung query `?search=`)                   | Public                            |
| `GET`           | `/api/media/{medium}`              | Menampilkan detail satu media berdasarkan ID                                    | Public                            |
| `GET`           | `/api/creator/media`               | Menampilkan daftar media milik Creator yang sedang login                        | Creator (`jwt.auth`, `creator`)   |
| `POST`          | `/api/media`                       | Menambahkan media baru (mendukung upload `thumbnail` via `multipart/form-data`) | Creator (`jwt.auth`, `creator`)   |
| `PUT` / `PATCH` | `/api/media/{medium}`              | Memperbarui data dan thumbnail media milik Creator                              | Creator (pemilik konten)          |
| `DELETE`        | `/api/media/{medium}`              | Menghapus media milik Creator beserta file thumbnail-nya                        | Creator (pemilik konten)          |
| `GET`           | `/api/users/{user}/collection`     | Menampilkan koleksi media milik pengguna                                        | Authenticated (pemilik akun)      |
| `POST`          | `/api/users/{user}/media/{medium}` | Menambahkan media ke koleksi pengguna                                           | Authenticated (pemilik akun)      |
| `DELETE`        | `/api/users/{user}/media/{medium}` | Menghapus media dari koleksi pengguna                                           | Authenticated (pemilik akun)      |

> **Catatan Update dengan File Upload:** Pada request pembaruan media yang menyertakan `FormData` (file `thumbnail`), frontend menggunakan method spoofing `POST /api/media/{medium}` dengan field `_method=PUT`.

---

## Postman Collection

Dokumentasi dan skenario pengujian seluruh REST API FlipPlay tersedia pada file collection berikut:

- Collection: [`docs/FlipPlay-Modul-6.postman_collection.json`](./docs/FlipPlay-Modul-6.postman_collection.json)

Collection disusun dalam 6 folder berurutan (`01 - Authentication`, `02 - Public Catalog`, `03 - Authorization & Validation`, `04 - Creator Studio`, `05 - User Collection`, dan `06 - Cleanup & Logout`) yang mencakup seluruh endpoint pada `backend-laravel/routes/api.php` beserta pengujian negatif (`401`, `403`, `422`).

### Cara Import

1. Pastikan MySQL dan server backend (`php artisan serve`) sudah berjalan.
2. Buka aplikasi Postman, klik **Import**, lalu pilih file `docs/FlipPlay-Modul-6.postman_collection.json`.
3. Buka tab **Variables** pada collection **FlipPlay - Modul 6 REST API**.

### Konfigurasi Variabel

| Variabel                                   | Pengisian                             | Keterangan                                                          |
| ------------------------------------------ | ------------------------------------- | ------------------------------------------------------------------- |
| `base_url`                                 | Default (`http://127.0.0.1:8000/api`) | Alamat base URL API Laravel tanpa garis miring di akhir             |
| `user_name`, `user_email`, `user_password` | Manual (lokal)                        | Kredensial akun demo `user` (password minimal 8 karakter)           |
| `creator_email`, `creator_password`        | Manual (lokal)                        | Kredensial akun demo `creator` yang sudah disiapkan                 |
| `search_keyword`                           | Opsional (`anime`)                    | Kata kunci untuk request pencarian katalog                          |
| `user_token`, `user_id`                    | Otomatis                              | Diisi oleh script `Login User`, dihapus saat `Logout User`          |
| `creator_token`, `creator_id`              | Otomatis                              | Diisi oleh script `Login Creator`, dihapus saat `Logout Creator`    |
| `public_media_id`                          | Otomatis                              | Diisi dari item pertama response `Get All Media`                    |
| `created_media_id`, `created_media_title`  | Otomatis                              | Diisi saat `Create Media`, dihapus saat `Delete Created Demo Media` |

### Penggunaan Token JWT Otomatis

- Jalankan **Register User** (jika akun user belum terdaftar), lalu jalankan **Login User** dan **Login Creator**.
- Test script pada kedua request login secara otomatis menyimpan `access_token` dan `user.id` ke variabel `user_token`/`user_id` serta `creator_token`/`creator_id`.
- Seluruh request terproteksi sudah dikonfigurasi menggunakan `Authorization: Bearer {{user_token}}` atau `Bearer {{creator_token}}`, serta memiliki _pre-request script_ yang melewati request bila variabel prasyarat belum terisi.
- Untuk pengujian upload gambar pada request **Update Media & Upload Thumbnail (PUT via POST)** (atau field `thumbnail` pada **Create Media**), pilih file gambar lokal (`JPG`/`JPEG`/`PNG`/`WEBP`, maks. 2 MB) sebelum mengirim request.
- Jalankan folder **06 - Cleanup & Logout** setelah pengujian untuk menghapus data media percobaan dan menginvalidasi token. Pastikan nilai password dan token tetap kosong sebelum melakukan export atau commit collection.

---

## Screenshots

### Halaman Login

<p align="center">
  <img src="./docs/screenshots/login.webp" alt="Halaman Login FlipPlay" width="760" />
</p>
<p align="center"><em>Tampilan halaman autentikasi pengguna dengan layout split dan validasi input per field.</em></p>

### Perbandingan Homepage (User vs Creator)

<table>
  <tr>
    <td align="center" valign="top" width="50%">
      <img src="./docs/screenshots/homepage-user.webp" alt="Homepage FlipPlay dengan akun User" width="380" />
      <br />
      <em>Homepage saat login sebagai <strong>User</strong> — katalog media tampil penuh tanpa menu Creator Studio pada navigasi.</em>
    </td>
    <td align="center" valign="top" width="50%">
      <img src="./docs/screenshots/homepage-creator.webp" alt="Homepage FlipPlay dengan akun Creator" width="380" />
      <br />
      <em>Homepage saat login sebagai <strong>Creator</strong> — menampilkan menu <strong>Creator Studio</strong> pada navigasi atas.</em>
    </td>
  </tr>
</table>

### Creator Studio

<p align="center">
  <img src="./docs/screenshots/creator-studio.webp" alt="Halaman Creator Studio FlipPlay" width="760" />
</p>
<p align="center"><em>Dashboard Creator Studio untuk menambah, memperbarui, menghapus media, serta mengunggah poster thumbnail 2:3.</em></p>

---

## Author

**Muhamad Robi Ardita**

- NIM: 202410370110002
- Program Studi: Informatika
- Universitas Muhammadiyah Malang
- GitHub: [@mrobi27](https://github.com/mrobi27)
- Repository: [FlipPlay](https://github.com/mrobi27/flipplay)
