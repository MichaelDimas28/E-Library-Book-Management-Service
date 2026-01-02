const http = require('http');
const https = require('https');
const fs = require('fs');
const url = require('url');
const path = require('path');

// Port untuk Service A
const PORT = process.env.PORT || 9001;

let books = [];
let nextBookId = 1;

// Load data buku dari file JSON
function loadBooks() {
  try {
    const data = fs.readFileSync('dummy_books.json', 'utf8');
    books = JSON.parse(data);
    // Set nextBookId berdasarkan ID tertinggi yang ada
    if (books.length > 0) {
      const maxId = Math.max(...books.map(b => b.id));
      nextBookId = maxId + 1;
    }
    console.log(`Book Service: Berhasil memuat ${books.length} buku. Next ID: ${nextBookId}`);
  } catch (err) {
    console.error('Book Service: Gagal memuat dummy_books.json:', err.message);
    books = [];
  }
}

// Simpan data buku ke file JSON
function saveBooks() {
  try {
    const data = JSON.stringify(books, null, 2);
    fs.writeFileSync('dummy_books.json', data, 'utf8');
    console.log(`💾 Book Service: Data tersimpan ke file (${books.length} buku)`);
    return true;
  } catch (err) {
    console.error('❌ Book Service: Gagal menyimpan ke dummy_books.json:', err.message);
    return false;
  }
}

// Fungsi untuk mengambil data dari Service B (Loan Service)
const LOAN_SERVICE_HOST = process.env.LOAN_SERVICE_HOST || 'localhost'; // Default localhost untuk development
const LOAN_SERVICE_USE_HTTPS = process.env.LOAN_SERVICE_USE_HTTPS === 'true';

function getLoansFromServiceB(callback) {
  const options = {
    hostname: LOAN_SERVICE_HOST,
    path: '/loans',
    method: 'GET'
  };

  // Jika menggunakan HTTPS (production dengan Cloudflare), gunakan HTTPS dan default port 443
  // Jika HTTP (localhost), gunakan HTTP dan port 9000
  if (LOAN_SERVICE_USE_HTTPS) {
    options.port = 443;
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          callback(null, JSON.parse(data));
        } catch (e) {
          callback(e, null);
        }
      });
    });

    req.on('error', (e) => {
      callback(e, null);
    });
    req.end();
  } else {
    options.port = 9000;
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          callback(null, JSON.parse(data));
        } catch (e) {
          callback(e, null);
        }
      });
    });

    req.on('error', (e) => {
      callback(e, null);
    });
    req.end();
  }
}

// Middleware CORS
function enableCORS(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

// Helper: Serve Static Files
function serveStaticFile(res, filename, contentType) {
  const filePath = path.join(__dirname, 'public', filename);
  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(500);
      res.end('Error loading ' + filename);
    } else {
      res.writeHead(200, { 
        'Content-Type': contentType,
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      });
      res.end(content);
    }
  });
}

const server = http.createServer((req, res) => {
  enableCORS(res);

  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;

  // Handle preflight request
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // === STATIC FILES ===
  if (req.method === 'GET' && (pathname === '/' || pathname === '/index.html')) {
    serveStaticFile(res, 'index.html', 'text/html');
    return;
  }
  if (req.method === 'GET' && pathname === '/style.css') {
    serveStaticFile(res, 'style.css', 'text/css');
    return;
  }
  if (req.method === 'GET' && pathname === '/script.js') {
    serveStaticFile(res, 'script.js', 'application/javascript');
    return;
  }

  // Endpoint: GET /books (Tampilkan semua buku)
  if (req.method === 'GET' && pathname === '/books') {
    res.setHeader('Content-Type', 'application/json');
    res.writeHead(200);
    res.end(JSON.stringify(books));
    console.log(`Request semua buku: Mengembalikan ${books.length} buku`);
    return;
  }

  // Endpoint: POST /books (Tambah buku baru)
  if (req.method === 'POST' && pathname === '/books') {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => {
      try {
        const { title, author } = JSON.parse(body);
        
        if (!title || !author) {
          res.setHeader('Content-Type', 'application/json');
          res.writeHead(400);
          res.end(JSON.stringify({ error: 'Title dan Author harus diisi' }));
          return;
        }

        const newBook = {
          id: nextBookId,
          title: title.trim(),
          author: author.trim(),
          available: true
        };

        books.push(newBook);
        nextBookId++;

        // Simpan ke file JSON
        saveBooks();

        res.setHeader('Content-Type', 'application/json');
        res.writeHead(201);
        res.end(JSON.stringify(newBook));
        console.log(`✅ Buku baru ditambahkan: ID ${newBook.id} - ${newBook.title}`);
      } catch (err) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Body request tidak valid' }));
      }
    });
    return;
  }

  // Endpoint: GET /books/:id/loans (Ambil riwayat peminjaman dari Service B)
  const bookLoansRegex = /^\/books\/(\d+)\/loans$/;
  const loansMatch = pathname.match(bookLoansRegex);

  if (req.method === 'GET' && loansMatch) {
    const bookId = parseInt(loansMatch[1], 10);
    
    getLoansFromServiceB((err, loans) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Gagal menghubungi Loan Service' }));
        console.error('Gagal menghubungi Loan Service:', err.message);
        return;
      }
      
      const bookLoans = loans.filter(l => l.book_id === bookId);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(bookLoans));
      console.log(`Request riwayat peminjaman buku ID ${bookId}: Ditemukan ${bookLoans.length} record`);
    });
    return;
  }

  // Endpoint: PUT /books/:id/availability (Update status ketersediaan)
  const availabilityRegex = /^\/books\/(\d+)\/availability$/;
  const availMatch = pathname.match(availabilityRegex);

  if (req.method === 'PUT' && availMatch) {
    const bookId = parseInt(availMatch[1], 10);
    let body = '';

    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => {
      try {
        const { available } = JSON.parse(body);
        const bookIndex = books.findIndex(b => b.id === bookId);

        if (bookIndex !== -1) {
          // Update status
          books[bookIndex].available = available;
          console.log(`Update Buku ID ${bookId}: Available = ${available}`);
          
          res.setHeader('Content-Type', 'application/json');
          res.writeHead(200);
          res.end(JSON.stringify({ 
            message: 'Status berhasil diperbarui', 
            book: books[bookIndex] 
          }));
        } else {
          res.setHeader('Content-Type', 'application/json');
          res.writeHead(404);
          res.end(JSON.stringify({ error: `Buku dengan ID ${bookId} tidak ditemukan` }));
        }
      } catch (err) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Body request tidak valid' }));
      }
    });
    return;
  }

  // Endpoint: GET /books/:id
  // Regex untuk mencocokkan /books/{angka}
  const bookIdRegex = /^\/books\/(\d+)$/;
  const match = pathname.match(bookIdRegex);

  if (req.method === 'GET' && match) {
    const bookId = parseInt(match[1], 10);
    const book = books.find(b => b.id === bookId);

    if (book) {
      res.setHeader('Content-Type', 'application/json');
      res.writeHead(200);
      res.end(JSON.stringify(book));
      console.log(`Request buku ID ${bookId}: Ditemukan`);
    } else {
      res.setHeader('Content-Type', 'application/json');
      res.writeHead(404);
      res.end(JSON.stringify({ error: `Buku dengan ID ${bookId} tidak ditemukan` }));
      console.log(`Request buku ID ${bookId}: Tidak ditemukan`);
    }
    return;
  }

  // Endpoint: DELETE /books/:id (Hapus buku)
  if (req.method === 'DELETE' && match) {
    const bookId = parseInt(match[1], 10);
    const bookIndex = books.findIndex(b => b.id === bookId);

    if (bookIndex !== -1) {
      const deletedBook = books.splice(bookIndex, 1)[0];
      
      // Simpan ke file JSON
      saveBooks();
      
      res.setHeader('Content-Type', 'application/json');
      res.writeHead(200);
      res.end(JSON.stringify({ 
        message: 'Buku berhasil dihapus', 
        book: deletedBook 
      }));
      console.log(`🗑️  Buku dihapus: ID ${bookId} - ${deletedBook.title}`);
    } else {
      res.setHeader('Content-Type', 'application/json');
      res.writeHead(404);
      res.end(JSON.stringify({ error: `Buku dengan ID ${bookId} tidak ditemukan` }));
      console.log(`⚠️  Hapus buku gagal: ID ${bookId} tidak ditemukan`);
    }
    return;
  }
  
  // Endpoint: GET /health
  if (req.method === 'GET' && pathname === '/health') {
    res.setHeader('Content-Type', 'application/json');
    res.writeHead(200);
    res.end(JSON.stringify({ status: 'sehat', service: 'Book Service' }));
    return;
  }

  // 404 Not Found untuk route lain
  res.writeHead(404);
  res.end('Endpoint tidak ditemukan');
});

// Start Server
loadBooks();
server.listen(PORT, () => {
  console.log(`Book Service berjalan di port ${PORT}`);
});
