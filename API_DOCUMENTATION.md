# Dokumentasi API - Book Service

Layanan untuk mengelola inventaris buku perpustakaan.

## Base URL
`http://<host>:9001`

## Endpoints

### 1. GET /books
Mengambil semua buku.

**Response Success (200):**
```json
[
  {
    "id": 101,
    "title": "Pemrograman Web Modern",
    "author": "Budi Raharjo",
    "available": true
  }
]
```

### 2. POST /books
Menambah buku baru. ID dibuat otomatis (auto-increment), status available otomatis true.

**Headers:** `Content-Type: application/json`

**Request Body:**
```json
{
  "title": "Judul Buku",
  "author": "Nama Penulis"
}
```

**Response Success (201):**
```json
{
  "id": 131,
  "title": "Judul Buku",
  "author": "Nama Penulis",
  "available": true
}
```

**Response Error (400):**
```json
{
  "error": "Title dan Author harus diisi"
}
```

### 3. GET /books/:id
Mengambil detail buku berdasarkan ID.

**URL Params:** `id=[integer]`

**Response Success (200):**
```json
{
  "id": 101,
  "title": "Pemrograman Web Modern",
  "author": "Budi Raharjo",
  "available": true
}
```

**Response Not Found (404):**
```json
{
  "error": "Buku dengan ID 101 tidak ditemukan"
}
```

### 4. DELETE /books/:id
Menghapus buku berdasarkan ID.

**URL Params:** `id=[integer]`

**Response Success (200):**
```json
{
  "message": "Buku berhasil dihapus",
  "book": {
    "id": 101,
    "title": "Pemrograman Web Modern",
    "author": "Budi Raharjo",
    "available": true
  }
}
```

**Response Not Found (404):**
```json
{
  "error": "Buku dengan ID 101 tidak ditemukan"
}
```

### 5. GET /books/:id/loans
Mengambil riwayat peminjaman buku dari Service B.

**URL Params:** `id=[integer]`

**Response Success (200):**
```json
[
  {
    "id": 1,
    "book_id": 101,
    "borrower_name": "Ahmad",
    "loan_date": "2023-10-01",
    "status": "borrowed"
  }
]
```

**Response Error (500):**
```json
{
  "error": "Gagal menghubungi Service B (Loan Service)"
}
```

### 6. PUT /books/:id/availability
Update status ketersediaan buku.

**URL Params:** `id=[integer]`

**Request Body:**
```json
{
  "available": false
}
```

**Response Success (200):**
```json
{
  "message": "Status berhasil diperbarui",
  "book": {
    "id": 101,
    "title": "Pemrograman Web Modern",
    "author": "Budi Raharjo",
    "available": false
  }
}
```

**Response Not Found (404):**
```json
{
  "error": "Buku dengan ID 101 tidak ditemukan"
}
```

**Response Bad Request (400):**
```json
{
  "error": "Body request tidak valid"
}
```

### 7. GET /health
Health check service.

**Response (200):**
```json
{
  "status": "sehat",
  "service": "Layanan Buku (Service A)"
}
```

## Integrasi Service B

Service A memanggil Service B untuk mendapatkan data peminjaman:
- **Endpoint:** `GET /loans`
- **Host Development:** `localhost:9000` (HTTP)
- **Host Production:** `stevan.tugastst.my.id` (HTTPS)
- **Data:** Semua riwayat peminjaman, difilter berdasarkan `book_id` di Service A

