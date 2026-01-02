// Untuk local testing: kosongkan API_URL (akan menggunakan same origin)
// Untuk production: isi dengan URL deployment Service A
const API_URL = ''; // Local: '' | Production: 'https://michael.tugastst.my.id'

let allBooks = []; // Store all books for search functionality

document.addEventListener('DOMContentLoaded', () => {
    fetchBooks();
});

async function fetchBooks() {
    const grid = document.getElementById('book-grid');
    const loading = document.getElementById('loading');
    
    // Clear existing books
    grid.innerHTML = '';

    try {
        const response = await fetch(`${API_URL}/books`);
        const books = await response.json();
        
        allBooks = books; // Store for search
        loading.style.display = 'none';
        
        displayBooks(books);

    } catch (error) {
        loading.innerHTML = `❌ Gagal memuat data: ${error.message}`;
    }
}

function displayBooks(books) {
    const grid = document.getElementById('book-grid');
    grid.innerHTML = '';
    
    if (books.length === 0) {
        grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #999;">Tidak ada buku yang ditemukan.</p>';
        return;
    }
    
    books.forEach(book => {
        const card = document.createElement('div');
        card.className = 'card';
        
        const statusClass = book.available ? 'available' : 'unavailable';
        const statusText = book.available ? 'Tersedia' : 'Sedang Dipinjam';

        card.innerHTML = `
            <span class="status-badge ${statusClass}">${statusText}</span>
            <h3>${book.title}</h3>
            <p><strong>Penulis:</strong> ${book.author}</p>
            <p style="font-size: 0.9em; color: #666;">ID: ${book.id}</p>
            <div class="button-group">
                <button class="btn-history" onclick="showHistory(${book.id}, '${book.title}')">
                    📜 Lihat Riwayat
                </button>
                <button class="btn-delete" onclick="deleteBook(${book.id}, '${book.title}')">
                    🗑️ Hapus
                </button>
            </div>
        `;
        grid.appendChild(card);
    });
}

// Fungsi pencarian buku
function searchBooks() {
    const searchInput = document.getElementById('search-input');
    const searchTerm = searchInput.value.toLowerCase().trim();
    const btnClear = document.getElementById('btn-clear');
    
    // Show/hide clear button
    btnClear.style.display = searchTerm ? 'inline-block' : 'none';
    
    if (searchTerm === '') {
        displayBooks(allBooks);
        return;
    }
    
    const filteredBooks = allBooks.filter(book => {
        const title = book.title.toLowerCase();
        const author = book.author.toLowerCase();
        return title.includes(searchTerm) || author.includes(searchTerm);
    });
    
    displayBooks(filteredBooks);
}

// Fungsi clear search
function clearSearch() {
    document.getElementById('search-input').value = '';
    document.getElementById('btn-clear').style.display = 'none';
    displayBooks(allBooks);
}

async function showHistory(bookId, bookTitle) {
    const modal = document.getElementById('modal-history');
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');

    modal.style.display = 'flex';
    modalTitle.textContent = `Riwayat: ${bookTitle}`;
    modalBody.innerHTML = '<p>Sedang menghubungi Service B...</p>';

    try {
        // Memanggil Service A yang akan mengambil data dari Service B
        const response = await fetch(`${API_URL}/books/${bookId}/loans`);
        
        if (!response.ok) throw new Error('Gagal mengambil data dari Service B');
        
        const loans = await response.json();

        if (loans.length === 0) {
            modalBody.innerHTML = '<p>Belum ada riwayat peminjaman untuk buku ini.</p>';
            return;
        }

        let html = `
            <table>
                <thead>
                    <tr>
                        <th>ID Peminjaman</th>
                        <th>Peminjam</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
        `;

        loans.forEach(loan => {
            html += `
                <tr>
                    <td>#${loan.id}</td>
                    <td>${loan.borrower_name}</td>
                    <td>${loan.status === 'borrowed' ? 'Masih Dipinjam' : 'Dikembalikan'}</td>
                </tr>
            `;
        });

        html += '</tbody></table>';
        modalBody.innerHTML = html;

    } catch (error) {
        modalBody.innerHTML = `<p style="color: red;">❌ Error: ${error.message}</p>`;
    }
}

function closeModal() {
    document.getElementById('modal-history').style.display = 'none';
}

// Fungsi untuk menampilkan modal tambah buku
function showAddBookModal() {
    document.getElementById('modal-add-book').style.display = 'flex';
    document.getElementById('form-add-book').reset();
}

function closeAddBookModal() {
    document.getElementById('modal-add-book').style.display = 'none';
}

// Fungsi untuk menambah buku baru
async function addBook(event) {
    event.preventDefault();
    
    const title = document.getElementById('book-title').value.trim();
    const author = document.getElementById('book-author').value.trim();

    if (!title || !author) {
        alert('Judul dan Penulis harus diisi!');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/books`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ title, author })
        });

        if (!response.ok) throw new Error('Gagal menambahkan buku');

        const newBook = await response.json();
        alert(`✅ Buku berhasil ditambahkan!\n\nID: ${newBook.id}\nJudul: ${newBook.title}\nPenulis: ${newBook.author}`);
        
        closeAddBookModal();
        clearSearch(); // Clear search jika ada
        fetchBooks(); // Reload daftar buku
    } catch (error) {
        alert(`❌ Error: ${error.message}`);
    }
}

// Fungsi untuk menghapus buku
async function deleteBook(bookId, bookTitle) {
    if (!confirm(`Apakah Anda yakin ingin menghapus buku:\n\n"${bookTitle}" (ID: ${bookId})?`)) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/books/${bookId}`, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error('Gagal menghapus buku');

        const result = await response.json();
        alert(`✅ ${result.message}\n\nBuku "${result.book.title}" telah dihapus`);
        clearSearch(); // Clear search jika ada
        fetchBooks(); // Reload daftar buku
    } catch (error) {
        alert(`❌ Error: ${error.message}`);
    }
}

window.onclick = function(event) {
    const modalHistory = document.getElementById('modal-history');
    const modalAddBook = document.getElementById('modal-add-book');
    
    if (event.target == modalHistory) {
        closeModal();
    }
    if (event.target == modalAddBook) {
        closeAddBookModal();
    }
}
