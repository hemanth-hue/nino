// Global variables
let allBooks = [];
let filteredBooks = [];
let currentConditionFilter = '';

// Load books when page loads
document.addEventListener('DOMContentLoaded', function() {
    loadBooks();
});

// Load books from API
async function loadBooks() {
    try {
        showLoadingState();
        const response = await fetch('tables/books?limit=100');
        const result = await response.json();
        
        allBooks = result.data || [];
        filteredBooks = [...allBooks];
        
        hideLoadingState();
        displayBooks(filteredBooks);
    } catch (error) {
        console.error('Error loading books:', error);
        hideLoadingState();
        showEmptyState();
    }
}

// Display books in grid
function displayBooks(books) {
    const booksGrid = document.getElementById('booksGrid');
    
    if (books.length === 0) {
        showEmptyState();
        return;
    }
    
    hideEmptyState();
    
    booksGrid.innerHTML = books.map(book => `
        <div class="book-card bg-white rounded-xl shadow-md overflow-hidden cursor-pointer" onclick="showBookDetails('${book.id}')">
            <div class="relative">
                <img src="${book.image_url || 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400'}" 
                     alt="${book.title}" 
                     class="book-image"
                     onerror="this.src='https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400'">
                <span class="absolute top-3 right-3 ${getConditionClass(book.condition)} condition-badge">
                    ${book.condition}
                </span>
            </div>
            <div class="p-5">
                <h3 class="font-bold text-xl mb-2 text-gray-800 heading-font line-clamp-2">${book.title}</h3>
                <p class="text-gray-600 mb-3 text-sm">${book.author}</p>
                <div class="flex justify-between items-center">
                    <span class="text-3xl font-bold text-purple-600">$${parseFloat(book.price).toFixed(2)}</span>
                    <span class="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-xs font-semibold">
                        ${book.category}
                    </span>
                </div>
                <div class="mt-4 pt-4 border-t border-gray-200">
                    <p class="text-sm text-gray-500 flex items-center">
                        <i class="fas fa-user mr-2 text-purple-600"></i>
                        ${book.seller_name}
                    </p>
                </div>
            </div>
        </div>
    `).join('');
}

// Get condition badge class
function getConditionClass(condition) {
    const classMap = {
        'Like New': 'condition-like-new',
        'Good': 'condition-good',
        'Fair': 'condition-fair',
        'Poor': 'condition-poor'
    };
    return classMap[condition] || 'condition-good';
}

// Show book details modal
function showBookDetails(bookId) {
    const book = allBooks.find(b => b.id === bookId);
    if (!book) return;
    
    document.getElementById('modalTitle').textContent = book.title;
    document.getElementById('modalAuthor').textContent = book.author;
    document.getElementById('modalISBN').textContent = book.isbn || 'N/A';
    document.getElementById('modalCategory').textContent = book.category;
    document.getElementById('modalPrice').textContent = `$${parseFloat(book.price).toFixed(2)}`;
    document.getElementById('modalDescription').textContent = book.description || 'No description available.';
    document.getElementById('modalSellerName').textContent = book.seller_name;
    document.getElementById('modalSellerEmail').textContent = book.seller_email;
    document.getElementById('modalSellerEmail').href = `mailto:${book.seller_email}?subject=Interested in "${book.title}"`;
    document.getElementById('modalSellerPhone').textContent = book.seller_phone || 'N/A';
    document.getElementById('modalImage').src = book.image_url || 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400';
    document.getElementById('contactEmailBtn').href = `mailto:${book.seller_email}?subject=Interested in "${book.title}"&body=Hi ${book.seller_name}, I'm interested in your book "${book.title}".`;
    
    const conditionBadge = document.getElementById('modalCondition');
    conditionBadge.textContent = book.condition;
    conditionBadge.className = `condition-badge ${getConditionClass(book.condition)}`;
    
    document.getElementById('detailsModal').classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close details modal
function closeDetailsModal() {
    document.getElementById('detailsModal').classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Open sell modal
function openSellModal() {
    document.getElementById('sellModal').classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close sell modal
function closeSellModal() {
    document.getElementById('sellModal').classList.remove('active');
    document.getElementById('sellBookForm').reset();
    document.body.style.overflow = 'auto';
}

// Handle sell book form submission
async function handleSellBook(event) {
    event.preventDefault();
    
    const bookData = {
        title: document.getElementById('bookTitle').value,
        author: document.getElementById('bookAuthor').value,
        isbn: document.getElementById('bookISBN').value,
        price: parseFloat(document.getElementById('bookPrice').value),
        category: document.getElementById('bookCategory').value,
        condition: document.getElementById('bookCondition').value,
        description: document.getElementById('bookDescription').value,
        image_url: document.getElementById('bookImageUrl').value || 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400',
        seller_name: document.getElementById('sellerName').value,
        seller_email: document.getElementById('sellerEmail').value,
        seller_phone: document.getElementById('sellerPhone').value
    };
    
    try {
        const response = await fetch('tables/books', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(bookData)
        });
        
        if (response.ok) {
            const newBook = await response.json();
            allBooks.unshift(newBook);
            filteredBooks = [...allBooks];
            displayBooks(filteredBooks);
            closeSellModal();
            
            // Show success message
            alert('✅ Your book has been listed successfully!');
        } else {
            throw new Error('Failed to list book');
        }
    } catch (error) {
        console.error('Error listing book:', error);
        alert('❌ Failed to list book. Please try again.');
    }
}

// Handle search
function handleSearch() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const category = document.getElementById('categoryFilter').value;
    
    filteredBooks = allBooks.filter(book => {
        const matchesSearch = searchTerm === '' || 
            book.title.toLowerCase().includes(searchTerm) ||
            book.author.toLowerCase().includes(searchTerm) ||
            (book.isbn && book.isbn.toLowerCase().includes(searchTerm));
        
        const matchesCategory = category === '' || book.category === category;
        const matchesCondition = currentConditionFilter === '' || book.condition === currentConditionFilter;
        
        return matchesSearch && matchesCategory && matchesCondition;
    });
    
    displayBooks(filteredBooks);
}

// Filter by condition
function filterByCondition(condition) {
    currentConditionFilter = condition;
    
    // Update active state of filter chips
    const filterChips = document.querySelectorAll('.filter-chip');
    filterChips.forEach(chip => {
        if ((condition === '' && chip.textContent.trim() === 'All Books') ||
            chip.textContent.trim() === condition) {
            chip.className = 'filter-chip px-4 py-2 rounded-full bg-purple-600 text-white font-medium hover:bg-purple-700 transition duration-300';
        } else {
            chip.className = 'filter-chip px-4 py-2 rounded-full bg-white text-gray-700 font-medium hover:bg-gray-100 transition duration-300 shadow-sm';
        }
    });
    
    handleSearch();
}

// Reset filters
function resetFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('categoryFilter').value = '';
    currentConditionFilter = '';
    
    // Reset filter chips
    const filterChips = document.querySelectorAll('.filter-chip');
    filterChips.forEach((chip, index) => {
        if (index === 0) {
            chip.className = 'filter-chip px-4 py-2 rounded-full bg-purple-600 text-white font-medium hover:bg-purple-700 transition duration-300';
        } else {
            chip.className = 'filter-chip px-4 py-2 rounded-full bg-white text-gray-700 font-medium hover:bg-gray-100 transition duration-300 shadow-sm';
        }
    });
    
    filteredBooks = [...allBooks];
    displayBooks(filteredBooks);
}

// Show loading state
function showLoadingState() {
    document.getElementById('loadingState').style.display = 'block';
    document.getElementById('booksGrid').style.display = 'none';
    document.getElementById('emptyState').style.display = 'none';
}

// Hide loading state
function hideLoadingState() {
    document.getElementById('loadingState').style.display = 'none';
    document.getElementById('booksGrid').style.display = 'grid';
}

// Show empty state
function showEmptyState() {
    document.getElementById('emptyState').style.display = 'flex';
    document.getElementById('booksGrid').style.display = 'none';
}

// Hide empty state
function hideEmptyState() {
    document.getElementById('emptyState').style.display = 'none';
}

// Close modals when clicking outside
window.onclick = function(event) {
    const detailsModal = document.getElementById('detailsModal');
    const sellModal = document.getElementById('sellModal');
    
    if (event.target === detailsModal) {
        closeDetailsModal();
    }
    if (event.target === sellModal) {
        closeSellModal();
    }
}

// Handle escape key to close modals
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        closeDetailsModal();
        closeSellModal();
    }
});