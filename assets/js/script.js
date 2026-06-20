// Wholesale Bazaar - Premium B2B JavaScript Controller

// Application State
let currentCategory = 'all';
let searchQuery = '';
let sortBy = 'default';
let cart = [];
let currentProduct = null;

// DOM Elements
const mainHeader = document.querySelector('.main-header');
const categoriesTrack = document.getElementById('categories-track');
const filterPills = document.getElementById('filter-pills');
const productsGrid = document.getElementById('products-grid');
const emptyState = document.getElementById('empty-state');
const resultsCount = document.getElementById('results-count');
const searchInput = document.getElementById('catalog-search');
const searchClearBtn = document.getElementById('search-clear-btn');
const sortSelect = document.getElementById('sort-select');
const resetFiltersBtn = document.getElementById('reset-filters-btn');

// Cart Elements
const cartToggleBtn = document.getElementById('cart-toggle-btn');
const cartBadge = document.getElementById('cart-badge');
const cartDrawer = document.getElementById('cart-drawer');
const cartDrawerClose = document.getElementById('cart-drawer-close');
const drawerOverlay = document.getElementById('drawer-overlay');
const cartItemsContainer = document.getElementById('cart-items-container');
const cartEmptyState = document.getElementById('cart-empty-state');
const cartFormContainer = document.getElementById('cart-form-container');
const cartDrawerFooter = document.getElementById('cart-drawer-footer');
const cartTotalCount = document.getElementById('cart-total-count');
const sendWhatsAppInquiryBtn = document.getElementById('send-whatsapp-inquiry-btn');
const buyerNameInput = document.getElementById('buyer-name');
const buyerShopInput = document.getElementById('buyer-shop');
const cartBrowseBtn = document.getElementById('cart-browse-btn');

// Modal Elements
const quickViewModal = document.getElementById('quickview-modal');
const modalClose = document.getElementById('modal-close');
const modalProductImg = document.getElementById('modal-product-img');
const modalProductCat = document.getElementById('modal-product-cat');
const modalProductName = document.getElementById('modal-product-name');
const modalProductPrice = document.getElementById('modal-product-price');
const modalProductMoq = document.getElementById('modal-product-moq');
const modalQtyInput = document.getElementById('modal-qty-input');
const modalQtyMinus = document.getElementById('modal-qty-minus');
const modalQtyPlus = document.getElementById('modal-qty-plus');
const modalAddToCart = document.getElementById('modal-add-to-cart');

// Mobile Menu Elements
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileNavDrawer = document.getElementById('mobile-nav-drawer');
const mobileDrawerClose = document.getElementById('mobile-drawer-close');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  // Load products and categories from products.js variables (already declared globally)
  loadCartFromStorage();
  initHeaderScroll();
  initCategories();
  initFilterPills();
  renderProducts();
  initEventListeners();
  initScrollSpy();
});

// Helper: Extract numeric value from MOQ string
function getMoqNumber(moqString) {
  const match = moqString.match(/\d+/);
  return match ? parseInt(match[0], 10) : 1;
}

// Header scroll effect
function initHeaderScroll() {
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      mainHeader.classList.add('scrolled');
    } else {
      mainHeader.classList.remove('scrolled');
    }
  });
}

// Populate Categories horizontal scrollbar
function initCategories() {
  if (!categoriesTrack) return;
  categoriesTrack.innerHTML = '';

  CATEGORIES.forEach(cat => {
    const card = document.createElement('div');
    card.className = `category-card ${currentCategory === cat.id ? 'active' : ''}`;
    card.setAttribute('data-id', cat.id);
    
    card.innerHTML = `
      <div class="category-img-box">
        <img src="${cat.image}" alt="${cat.name}" loading="lazy">
      </div>
      <span class="category-title">${cat.name}</span>
    `;
    
    card.addEventListener('click', () => {
      filterByCategory(cat.id);
      document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
    });
    
    categoriesTrack.appendChild(card);
  });
}

// Populate filter pills dynamically
function initFilterPills() {
  if (!filterPills) return;
  // Keep the 'All' pill and clear the rest
  const allPill = filterPills.querySelector('[data-category="all"]');
  filterPills.innerHTML = '';
  filterPills.appendChild(allPill);

  CATEGORIES.forEach(cat => {
    const pill = document.createElement('button');
    pill.className = `filter-pill ${currentCategory === cat.id ? 'active' : ''}`;
    pill.setAttribute('data-category', cat.id);
    pill.innerText = cat.name;
    
    pill.addEventListener('click', () => {
      filterByCategory(cat.id);
    });
    
    filterPills.appendChild(pill);
  });
}

// Handle category filtering updates
function filterByCategory(categoryId) {
  currentCategory = categoryId;
  
  // Update Pills UI
  document.querySelectorAll('.filter-pill').forEach(pill => {
    if (pill.getAttribute('data-category') === categoryId) {
      pill.classList.add('active');
    } else {
      pill.classList.remove('active');
    }
  });
  
  // Update Category Cards UI
  document.querySelectorAll('.category-card').forEach(card => {
    if (card.getAttribute('data-id') === categoryId) {
      card.classList.add('active');
    } else {
      card.classList.remove('active');
    }
  });
  
  renderProducts();
}

// Render dynamic products grid
function renderProducts() {
  if (!productsGrid) return;
  productsGrid.innerHTML = '';
  
  // Filter products by category & search query
  let filtered = PRODUCTS.filter(p => {
    const matchesCategory = currentCategory === 'all' || p.category === currentCategory;
    const matchesSearch = searchQuery === '' || 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.categoryName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });
  
  // Sort products
  if (sortBy === 'name-asc') {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortBy === 'name-desc') {
    filtered.sort((a, b) => b.name.localeCompare(a.name));
  }
  
  // Render results
  if (filtered.length === 0) {
    productsGrid.style.display = 'none';
    emptyState.style.display = 'block';
    resultsCount.innerText = 'No products match your criteria';
  } else {
    productsGrid.style.display = 'grid';
    emptyState.style.display = 'none';
    resultsCount.innerText = `Showing ${filtered.length} products`;
    
    filtered.forEach(p => {
      const card = document.createElement('div');
      card.className = 'product-card';
      card.innerHTML = `
        <div class="product-img-box">
          <img src="${p.image}" alt="${p.name}" loading="lazy">
          <span class="card-cat-tag">${p.categoryName}</span>
          <button class="quick-view-btn" data-id="${p.id}" aria-label="Quick View">
            <i class="fa-solid fa-eye"></i>
          </button>
        </div>
        <div class="product-card-body">
          <h3 class="product-card-title">${p.name}</h3>
          <div class="product-price-row">
            <span class="price-est-label">Wholesale Price (Est.)</span>
            <span class="price-range-val">${p.price}</span>
          </div>
          <div class="product-moq-info">
            <i class="fa-solid fa-box-open gold-icon"></i>
            <span>MOQ: <strong>${p.minOrder}</strong></span>
          </div>
          <button class="add-inquiry-btn" data-id="${p.id}">
            <i class="fa-solid fa-plus"></i> <span class="btn-text-label">Add to List</span>
          </button>
        </div>
      `;
      
      // Bind click triggers
      card.querySelector('.add-inquiry-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        const moq = getMoqNumber(p.minOrder);
        addToCart(p.id, moq);
      });
      
      card.querySelector('.quick-view-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        openQuickView(p.id);
      });
      
      productsGrid.appendChild(card);
    });
  }
}

// Open Quick View Modal
function openQuickView(productId) {
  const p = PRODUCTS.find(prod => prod.id === productId);
  if (!p) return;
  
  currentProduct = p;
  modalProductImg.src = p.image;
  modalProductImg.alt = p.name;
  modalProductCat.innerText = p.categoryName;
  modalProductName.innerText = p.name;
  modalProductPrice.innerText = p.price;
  modalProductMoq.innerText = p.minOrder;
  
  const moqVal = getMoqNumber(p.minOrder);
  modalQtyInput.value = moqVal;
  modalQtyInput.min = moqVal;
  
  quickViewModal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

// Close Quick View Modal
function closeQuickView() {
  quickViewModal.classList.remove('open');
  document.body.style.overflow = 'auto';
  currentProduct = null;
}

// Cart Drawer management
function toggleCartDrawer(open) {
  if (open) {
    cartDrawer.classList.add('open');
    drawerOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  } else {
    cartDrawer.classList.remove('open');
    drawerOverlay.classList.remove('open');
    document.body.style.overflow = 'auto';
  }
}

// Add Item to Cart / Inquiry list
function addToCart(productId, qty) {
  const p = PRODUCTS.find(prod => prod.id === productId);
  if (!p) return;
  
  const existingIdx = cart.findIndex(item => item.product.id === productId);
  const addQty = parseInt(qty, 10) || 1;
  const moqLimit = getMoqNumber(p.minOrder);
  
  if (existingIdx > -1) {
    cart[existingIdx].quantity += addQty;
  } else {
    // Ensure initial quantity added meets MOQ constraints
    const finalQty = addQty < moqLimit ? moqLimit : addQty;
    cart.push({ product: p, quantity: finalQty });
  }
  
  saveCartToStorage();
  updateCartUI();
  
  // Show drawer for visual affirmation
  toggleCartDrawer(true);
}

// Remove Item from Cart
function removeFromCart(productId) {
  cart = cart.filter(item => item.product.id !== productId);
  saveCartToStorage();
  updateCartUI();
}

// Change Quantity directly in cart drawer
function updateCartItemQty(productId, newQty) {
  const pIdx = cart.findIndex(item => item.product.id === productId);
  if (pIdx === -1) return;
  
  const p = cart[pIdx].product;
  const moq = getMoqNumber(p.minOrder);
  let finalQty = parseInt(newQty, 10) || moq;
  
  if (finalQty < moq) {
    finalQty = moq; // Enforce B2B MOQ bounds
  }
  
  cart[pIdx].quantity = finalQty;
  saveCartToStorage();
  updateCartUI();
}

// Update UI badges, item list, totals
function updateCartUI() {
  let totalCount = 0;
  cartItemsContainer.innerHTML = '';
  
  if (cart.length === 0) {
    cartItemsContainer.style.display = 'none';
    cartEmptyState.style.display = 'block';
    cartFormContainer.style.display = 'none';
    cartDrawerFooter.style.display = 'none';
    cartBadge.innerText = '0';
    cartBadge.style.display = 'none';
  } else {
    cartItemsContainer.style.display = 'flex';
    cartEmptyState.style.display = 'none';
    cartFormContainer.style.display = 'block';
    cartDrawerFooter.style.display = 'block';
    
    cart.forEach(item => {
      totalCount += item.quantity;
      const moqLimit = getMoqNumber(item.product.minOrder);
      
      const itemRow = document.createElement('div');
      itemRow.className = 'cart-item';
      itemRow.innerHTML = `
        <div class="cart-item-img-box">
          <img src="${item.product.image}" alt="${item.product.name}">
        </div>
        <div class="cart-item-details">
          <h4 class="cart-item-title">${item.product.name}</h4>
          <span class="cart-item-meta">Wholesale Rate: ${item.product.price}</span>
          <div class="cart-item-actions">
            <div class="cart-item-qty">
              <button class="qty-btn minus-btn"><i class="fa-solid fa-minus"></i></button>
              <input type="number" class="cart-qty-val" value="${item.quantity}" min="${moqLimit}">
              <button class="qty-btn plus-btn"><i class="fa-solid fa-plus"></i></button>
            </div>
          </div>
        </div>
        <button class="cart-item-remove-btn" aria-label="Remove item"><i class="fa-solid fa-trash-can"></i></button>
      `;
      
      // Wire event listeners inside cart item
      const qtyInput = itemRow.querySelector('.cart-qty-val');
      const minusBtn = itemRow.querySelector('.minus-btn');
      const plusBtn = itemRow.querySelector('.plus-btn');
      const removeBtn = itemRow.querySelector('.cart-item-remove-btn');
      
      qtyInput.addEventListener('change', (e) => {
        updateCartItemQty(item.product.id, e.target.value);
      });
      
      minusBtn.addEventListener('click', () => {
        if (item.quantity > moqLimit) {
          updateCartItemQty(item.product.id, item.quantity - 1);
        }
      });
      
      plusBtn.addEventListener('click', () => {
        updateCartItemQty(item.product.id, item.quantity + 1);
      });
      
      removeBtn.addEventListener('click', () => {
        removeFromCart(item.product.id);
      });
      
      cartItemsContainer.appendChild(itemRow);
    });
    
    cartBadge.innerText = cart.length;
    cartBadge.style.display = 'flex';
    cartTotalCount.innerText = `${totalCount} items`;
  }
}

// Compile order list and open WhatsApp
function sendWhatsAppInquiry() {
  if (cart.length === 0) return;
  
  const buyerName = buyerNameInput.value.trim();
  const buyerShop = buyerShopInput.value.trim();
  
  let msg = `Hello Wholesale Bazaar,\n\nI would like to place a wholesale inquiry for the following products:\n`;
  msg += `-------------------------------------------\n`;
  
  cart.forEach((item, index) => {
    msg += `${index + 1}. ${item.product.name} [ID: ${item.product.id}]\n`;
    msg += `   - Quantity: ${item.quantity} ${item.product.unit}\n`;
    msg += `   - Price Est: ${item.product.price}\n\n`;
  });
  
  msg += `-------------------------------------------\n`;
  if (buyerName) msg += `Buyer Name: ${buyerName}\n`;
  if (buyerShop) msg += `Business / Shop Name: ${buyerShop}\n`;
  msg += `Inquiry sent from B2B Wholesale Portal. Please confirm stock availability and shipping costs.`;
  
  // Format target WhatsApp URL
  const encodedMsg = encodeURIComponent(msg);
  const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMsg}`;
  
  // Open in a new tab
  window.open(waUrl, '_blank');
}

// Local Storage helpers
function saveCartToStorage() {
  localStorage.setItem('wb_b2b_cart', JSON.stringify(cart));
}

function loadCartFromStorage() {
  const stored = localStorage.getItem('wb_b2b_cart');
  if (stored) {
    try {
      cart = JSON.parse(stored);
      updateCartUI();
    } catch (e) {
      cart = [];
    }
  }
}

// Handle all UI event listeners
function initEventListeners() {
  // Mobile menu drawers
  mobileMenuBtn.addEventListener('click', () => {
    mobileNavDrawer.classList.add('open');
    drawerOverlay.classList.add('open');
  });
  
  mobileDrawerClose.addEventListener('click', () => {
    mobileNavDrawer.classList.remove('open');
    drawerOverlay.classList.remove('open');
  });
  
  // Cart toggle
  cartToggleBtn.addEventListener('click', () => toggleCartDrawer(true));
  cartDrawerClose.addEventListener('click', () => toggleCartDrawer(false));
  drawerOverlay.addEventListener('click', () => {
    toggleCartDrawer(false);
    mobileNavDrawer.classList.remove('open');
  });
  
  // Search actions
  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    if (searchQuery.length > 0) {
      searchClearBtn.style.display = 'block';
    } else {
      searchClearBtn.style.display = 'none';
    }
    renderProducts();
  });
  
  searchClearBtn.addEventListener('click', () => {
    searchInput.value = '';
    searchQuery = '';
    searchClearBtn.style.display = 'none';
    renderProducts();
  });
  
  // Sorting dropdown selector
  sortSelect.addEventListener('change', (e) => {
    sortBy = e.target.value;
    renderProducts();
  });
  
  // Reset search button when empty
  resetFiltersBtn.addEventListener('click', () => {
    searchInput.value = '';
    searchQuery = '';
    currentCategory = 'all';
    searchClearBtn.style.display = 'none';
    filterByCategory('all');
  });
  
  // Quick View Modal closures
  modalClose.addEventListener('click', closeQuickView);
  quickViewModal.addEventListener('click', (e) => {
    if (e.target === quickViewModal) closeQuickView();
  });
  
  // Modal quantity selector behaviors
  modalQtyMinus.addEventListener('click', () => {
    if (!currentProduct) return;
    const moq = getMoqNumber(currentProduct.minOrder);
    let val = parseInt(modalQtyInput.value, 10) || moq;
    if (val > moq) {
      modalQtyInput.value = val - 1;
    }
  });
  
  modalQtyPlus.addEventListener('click', () => {
    let val = parseInt(modalQtyInput.value, 10) || 1;
    modalQtyInput.value = val + 1;
  });
  
  modalQtyInput.addEventListener('change', () => {
    if (!currentProduct) return;
    const moq = getMoqNumber(currentProduct.minOrder);
    let val = parseInt(modalQtyInput.value, 10);
    if (isNaN(val) || val < moq) {
      modalQtyInput.value = moq;
    }
  });
  
  // Add to cart from modal
  modalAddToCart.addEventListener('click', () => {
    if (!currentProduct) return;
    const qty = parseInt(modalQtyInput.value, 10);
    addToCart(currentProduct.id, qty);
    closeQuickView();
  });
  
  // WhatsApp Cart compile trigger
  sendWhatsAppInquiryBtn.addEventListener('click', sendWhatsAppInquiry);
  
  // Browse products click from cart empty state
  cartBrowseBtn.addEventListener('click', () => {
    toggleCartDrawer(false);
    document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
  });
  
  // Categories horizontal slider scrolling triggers
  const track = document.getElementById('categories-track');
  const scrollLeftBtn = document.getElementById('cat-scroll-left');
  const scrollRightBtn = document.getElementById('cat-scroll-right');
  
  if (track && scrollLeftBtn && scrollRightBtn) {
    scrollLeftBtn.addEventListener('click', () => {
      track.scrollBy({ left: -200, behavior: 'smooth' });
    });
    
    scrollRightBtn.addEventListener('click', () => {
      track.scrollBy({ left: 200, behavior: 'smooth' });
    });
  }
}

// Scrollspy and smooth scrolling behavior
function initScrollSpy() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links .nav-link');
  
  window.addEventListener('scroll', () => {
    let current = '';
    const scrollPosition = window.scrollY + 120; // offset for sticky navbar
    
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
        current = section.getAttribute('id');
      }
    });
    
    navLinks.forEach(link => {
      link.classList.remove('active');
      const href = link.getAttribute('href');
      if (href === `#${current}`) {
        link.classList.add('active');
      }
    });
  });
  
  // Add smooth scroll click handler to nav links, mobile drawer links, and footer links
  const scrollLinks = document.querySelectorAll('.nav-link, .drawer-link, .footer-links-col a[href^="#"]');
  scrollLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId.startsWith('#')) {
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
          e.preventDefault();
          
          // Close mobile nav drawer if open
          if (mobileNavDrawer && mobileNavDrawer.classList.contains('open')) {
            mobileNavDrawer.classList.remove('open');
            drawerOverlay.classList.remove('open');
          }
          
          const headerOffset = 80;
          const elementPosition = targetElement.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
          
          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
          });
          
          // Manually update active link state on click
          if (link.classList.contains('nav-link')) {
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
          }
        }
      }
    });
  });
}
