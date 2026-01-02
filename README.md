# Book Service - E-Library System

## Deskripsi Layanan

Layanan inventaris buku (Service A) yang mengelola data buku perpustakaan. Layanan ini menyediakan fitur untuk melihat daftar buku, menambah buku baru, menghapus buku, dan mengambil riwayat peminjaman buku dari Service B.

## Informasi Mahasiswa

- NIM: 18223076
- Nama: Michael
- Mata Kuliah: II3160 Teknologi Sistem Terintegrasi

## Tech Stack

- **Runtime**: Node.js v18+
- **Web Server**: HTTP built-in module
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Data Storage**: JSON file (dummy_books.json)
- **Containerization**: Docker
- **Deployment**: Cloudflare Tunnel

## API Eksternal yang Dipanggil

### Service B - Loan Service
- **URL Production**: https://stevan.tugastst.my.id
- **URL Development**: http://localhost:9000
- **Endpoint**: GET /loans
- **Fungsi**: Mengambil data riwayat peminjaman buku
- **Protocol**: HTTPS (production), HTTP (development)

## Cara Mengakses Layanan

### Production
```
https://michael.tugastst.my.id
```

### Development (Local)

1. Install dependencies (jika ada):
npm install

2. Jalankan server:
npm run dev

3. Akses di browser:
http://localhost:9001

### Docker

1. Build dan jalankan container:
docker-compose up --build
```

2. Akses di browser:
```
http://localhost:9001
```

## Endpoints API

### GET /books
Mengambil semua data buku.

### POST /books
Menambah buku baru.
- Body: `{ "title": "string", "author": "string" }`

### GET /books/:id
Mengambil detail buku berdasarkan ID.

### DELETE /books/:id
Menghapus buku berdasarkan ID.

### GET /books/:id/loans
Mengambil riwayat peminjaman buku dari Service B.

### PUT /books/:id/availability
Update status ketersediaan buku.

### GET /health
Health check endpoint.

## Fitur Utama

- Tampilan daftar buku dengan status ketersediaan
- Pencarian buku berdasarkan judul atau penulis
- Tambah buku baru dengan ID auto-increment
- Hapus buku dari inventaris
- Lihat riwayat peminjaman buku (integrasi dengan Service B)
- Data persisten tersimpan di file JSON

## Environment Variables

- `PORT`: Port server (default: 9001)
- `LOAN_SERVICE_HOST`: Hostname Service B (default: localhost)
- `LOAN_SERVICE_USE_HTTPS`: Gunakan HTTPS untuk Service B (default: false)

## Struktur Project

```
Book-service-18223076/
├── server.js                 # Server utama
├── dummy_books.json          # Database buku
├── package.json              # Dependencies
├── Dockerfile                # Docker configuration
├── docker-compose.yml        # Docker compose configuration
├── API_DOCUMENTATION.md      # Dokumentasi API lengkap
├── public/
│   ├── index.html           # Frontend HTML
│   ├── script.js            # Frontend JavaScript
│   └── style.css            # Frontend CSS
└── README.md                # File ini
```

## Dokumentasi Lengkap

Lihat [API_DOCUMENTATION.md](API_DOCUMENTATION.md) untuk dokumentasi API yang lebih detail.
