// ClothCraft Billing System - Pure HTML/CSS/JS Version
class ClothCraftApp {
    constructor() {
        this.products = JSON.parse(localStorage.getItem('products') || '[]');
        this.orders = JSON.parse(localStorage.getItem('orders') || '[]');
        this.cart = [];
        this.currentTab = 'billing';
        this.isAuthenticated = false;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderProducts();
        this.updateStats();
        this.initializeLucide();
        this.setupScrollEffects();
    }

    setupEventListeners() {
        // Login
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // Logout
        document.getElementById('logoutBtn').addEventListener('click', () => {
            this.handleLogout();
        });

        // Navigation
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                this.switchTab(e.currentTarget.dataset.tab);
            });
        });

        // Product Management
        document.getElementById('addProductBtn').addEventListener('click', () => {
            this.openProductModal();
        });

        document.getElementById('productForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveProduct();
        });

        document.getElementById('closeProductModal').addEventListener('click', () => {
            this.closeProductModal();
        });

        // Cart & Checkout
        document.getElementById('checkoutBtn').addEventListener('click', () => {
            this.openPaymentModal();
        });

        document.getElementById('markPaidBtn').addEventListener('click', () => {
            this.markOrderPaid();
        });

        document.getElementById('cancelPayment').addEventListener('click', () => {
            this.closePaymentModal();
        });

        // CSV Export
        document.getElementById('exportCsvBtn').addEventListener('click', () => {
            this.exportProductsCSV();
        });

        document.getElementById('downloadProductsBtn').addEventListener('click', () => {
            this.exportProductsCSV();
        });

        document.getElementById('downloadOrdersBtn').addEventListener('click', () => {
            this.exportOrdersCSV();
        });

        document.getElementById('downloadAllBtn').addEventListener('click', () => {
            this.downloadAllData();
        });

        // CSV Import
        document.getElementById('csvImport').addEventListener('change', (e) => {
            this.importCSV(e.target.files[0]);
        });

        // Search
        document.getElementById('productSearch').addEventListener('input', (e) => {
            this.filterProducts(e.target.value);
        });

        document.getElementById('productSearchManage').addEventListener('input', (e) => {
            this.filterProductsManage(e.target.value);
        });

        // Order Details
        document.getElementById('closeOrderModal').addEventListener('click', () => {
            this.closeOrderModal();
        });

        // Custom QR
        document.getElementById('showCustomQR').addEventListener('click', () => {
            this.showCustomQR();
        });
    }

    handleLogin() {
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        if (username === 'admin' && password === 'clothcraft123') {
            this.isAuthenticated = true;
            document.getElementById('loginScreen').classList.add('hidden');
            document.getElementById('mainApp').classList.remove('hidden');
            this.showToast('Login successful!');
        } else {
            this.showToast('Invalid credentials');
        }
    }

    handleLogout() {
        this.isAuthenticated = false;
        document.getElementById('loginScreen').classList.remove('hidden');
        document.getElementById('mainApp').classList.add('hidden');
        this.showToast('Logged out successfully');
    }

    switchTab(tabName) {
        // Update navigation
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.add('hidden');
        });
        document.getElementById(`${tabName}Tab`).classList.remove('hidden');

        this.currentTab = tabName;

        // Load tab-specific data
        if (tabName === 'products') {
            this.renderProductsManage();
        } else if (tabName === 'orders') {
            this.renderOrders();
        }
    }

    renderProducts() {
        const container = document.getElementById('productGrid');
        container.innerHTML = '';

        this.products.forEach(product => {
            const productCard = this.createProductCard(product);
            container.appendChild(productCard);
        });
    }

    createProductCard(product) {
        const div = document.createElement('div');
        div.className = 'product-card';
        div.innerHTML = `
            <div class="mb-3">
                <h3 class="font-medium text-gray-900 text-sm mb-1">${product.name}</h3>
                <div class="flex items-center justify-between text-xs text-gray-500 mb-2">
                    <span>${product.description}</span>
                    <span>${product.size} • ${product.color}</span>
                </div>
                <div class="flex items-center justify-between">
                    <div>
                        <span class="font-bold text-emerald-600">₹${this.calculateDiscountedPrice(product)}</span>
                        ${product.discount > 0 ? `<span class="text-xs text-gray-500 line-through ml-1">₹${product.price}</span>` : ''}
                    </div>
                    <span class="text-xs text-emerald-600">${product.stock} left</span>
                </div>
                <div class="mt-3 opacity-0 transition-opacity duration-300 add-to-cart-btn">
                    <button class="w-full btn-primary text-sm">
                        <i data-lucide="shopping-cart" class="w-4 h-4 inline mr-1 cart-icon"></i>
                        Add to Cart
                    </button>
                </div>
            </div>
        `;
        
        // Show add to cart button on hover
        div.addEventListener('mouseenter', () => {
            div.querySelector('.add-to-cart-btn').classList.remove('opacity-0');
            div.querySelector('.add-to-cart-btn').classList.add('opacity-100');
        });
        
        div.addEventListener('mouseleave', () => {
            div.querySelector('.add-to-cart-btn').classList.add('opacity-0');
            div.querySelector('.add-to-cart-btn').classList.remove('opacity-100');
        });
        
        div.addEventListener('click', () => {
            this.addToCart(product);
        });

        return div;
    }

    calculateDiscountedPrice(product) {
        return Math.round(product.price * (1 - product.discount / 100));
    }

    addToCart(product) {
        const existingItem = this.cart.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.cart.push({
                ...product,
                quantity: 1
            });
        }

        this.updateCart();
        this.showToast(`${product.name} added to cart`);
    }

    updateCart() {
        const container = document.getElementById('cartItems');
        const totalElement = document.getElementById('cartTotal');
        
        container.innerHTML = '';

        let total = 0;
        this.cart.forEach(item => {
            const itemTotal = this.calculateDiscountedPrice(item) * item.quantity;
            total += itemTotal;

            const itemDiv = document.createElement('div');
            itemDiv.className = 'flex justify-between items-center text-sm';
            itemDiv.innerHTML = `
                <div>
                    <div class="font-medium">${item.name}</div>
                    <div class="text-gray-500">${item.size} • ${item.color}</div>
                </div>
                <div class="text-right">
                    <div class="font-bold">₹${itemTotal}</div>
                    <div class="text-gray-500">${item.quantity}x ₹${this.calculateDiscountedPrice(item)}</div>
                </div>
            `;
            container.appendChild(itemDiv);
        });

        totalElement.textContent = `₹${total.toLocaleString()}`;
    }

    openPaymentModal() {
        if (this.cart.length === 0) {
            this.showToast('Cart is empty');
            return;
        }

        const total = this.cart.reduce((sum, item) => {
            return sum + (this.calculateDiscountedPrice(item) * item.quantity);
        }, 0);

        document.getElementById('paymentTotal').textContent = `₹${total.toLocaleString()}`;
        const modal = document.getElementById('paymentModal');
        modal.classList.remove('hidden');
        modal.classList.add('modal-enter');
        this.generateQRCode(total);
    }

    generateQRCode(amount) {
        const qrContainer = document.getElementById('qrCode');
        qrContainer.innerHTML = `
            <div class="text-center">
                <div class="w-32 h-32 bg-gray-200 mx-auto mb-2 flex items-center justify-center">
                    <i data-lucide="qr-code" class="w-16 h-16 text-gray-400"></i>
                </div>
                <p class="text-sm text-gray-600">Scan QR to pay ₹${amount.toLocaleString()}</p>
            </div>
        `;
        this.initializeLucide();
    }

    showCustomQR() {
        const qrContainer = document.getElementById('qrCode');
        qrContainer.innerHTML = `
            <div class="text-center">
                <img src="QR Scanner/QR Scanner.jpg" alt="Custom QR Code" class="w-32 h-32 mx-auto mb-2 object-cover rounded">
                <p class="text-sm text-gray-600">Custom QR Code</p>
            </div>
        `;
    }

    markOrderPaid() {
        const customerName = document.getElementById('customerName').value;
        const customerPhone = document.getElementById('customerPhone').value;

        if (!customerName || !customerPhone) {
            this.showToast('Please fill in customer details');
            return;
        }

        const order = {
            id: this.orders.length + 1,
            customer_name: customerName,
            customer_phone: customerPhone,
            items: JSON.stringify(this.cart),
            total_amount: this.cart.reduce((sum, item) => {
                return sum + (this.calculateDiscountedPrice(item) * item.quantity);
            }, 0),
            discount_amount: this.cart.reduce((sum, item) => {
                return sum + ((item.price - this.calculateDiscountedPrice(item)) * item.quantity);
            }, 0),
            status: 'completed',
            payment_method: 'UPI',
            created_at: new Date().toISOString()
        };

        this.orders.unshift(order);

        // Update product stock
        this.cart.forEach(cartItem => {
            const product = this.products.find(p => p.id === cartItem.id);
            if (product) {
                product.stock -= cartItem.quantity;
            }
        });

        this.saveData();
        this.cart = [];
        this.closePaymentModal();
        this.updateCart();
        this.renderProducts();
        this.updateStats();
        this.showToast('Order completed successfully!');
    }

    closePaymentModal() {
        document.getElementById('paymentModal').classList.add('hidden');
        document.getElementById('paymentForm').reset();
    }

    openProductModal(product = null) {
        if (product) {
            document.getElementById('productId').value = product.id;
            document.getElementById('productName').value = product.name;
            document.getElementById('productDescription').value = product.description;
            document.getElementById('productPrice').value = product.price;
            document.getElementById('productDiscount').value = product.discount;
            document.getElementById('productCategory').value = product.category;
            document.getElementById('productSize').value = product.size;
            document.getElementById('productColor').value = product.color;
            document.getElementById('productStock').value = product.stock;
        } else {
            document.getElementById('productForm').reset();
        }
        const modal = document.getElementById('productModal');
        modal.classList.remove('hidden');
        modal.classList.add('modal-enter');
    }

    closeProductModal() {
        document.getElementById('productModal').classList.add('hidden');
    }

    saveProduct() {
        const id = document.getElementById('productId').value;
        const product = {
            id: id ? parseInt(id) : Date.now(),
            name: document.getElementById('productName').value,
            description: document.getElementById('productDescription').value,
            price: parseFloat(document.getElementById('productPrice').value),
            discount: parseFloat(document.getElementById('productDiscount').value) || 0,
            category: document.getElementById('productCategory').value,
            size: document.getElementById('productSize').value,
            color: document.getElementById('productColor').value,
            stock: parseInt(document.getElementById('productStock').value)
        };

        if (id) {
            const index = this.products.findIndex(p => p.id === parseInt(id));
            this.products[index] = product;
        } else {
            this.products.push(product);
        }

        this.saveData();
        this.closeProductModal();
        this.renderProducts();
        this.renderProductsManage();
        this.updateStats();
        this.showToast('Product saved successfully!');
    }

    renderProductsManage() {
        const container = document.getElementById('productsGrid');
        container.innerHTML = '';

        this.products.forEach(product => {
            const productCard = this.createProductManageCard(product);
            container.appendChild(productCard);
        });

        this.updateCategoryFilter();
    }

    createProductManageCard(product) {
        const div = document.createElement('div');
        div.className = 'card card-hover overflow-hidden';
        div.innerHTML = `
            <div class="p-6">
                <div class="flex justify-between items-start mb-4">
                    <div class="flex-1">
                        <h3 class="font-semibold text-lg text-gray-900 mb-1">${product.name}</h3>
                        <p class="text-sm text-gray-600 mb-3">${product.description}</p>
                    </div>
                    <div class="flex space-x-1 ml-2">
                        <button class="edit-product p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded">
                            <i data-lucide="square-pen" class="w-4 h-4"></i>
                        </button>
                        <button class="delete-product p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded">
                            <i data-lucide="trash2" class="w-4 h-4"></i>
                        </button>
                    </div>
                </div>
                <div class="space-y-3">
                    <div class="flex items-center justify-between">
                        <span class="text-sm text-gray-500">Price:</span>
                        <div class="text-right">
                            <span class="text-lg font-bold text-emerald-600">₹${this.calculateDiscountedPrice(product)}</span>
                            ${product.discount > 0 ? `<span class="text-sm text-gray-500 line-through ml-2">₹${product.price}</span>` : ''}
                        </div>
                    </div>
                    ${product.discount > 0 ? `
                    <div class="flex items-center justify-between">
                        <span class="text-sm text-gray-500">Discount:</span>
                        <span class="text-sm font-medium text-red-600">${product.discount}% OFF</span>
                    </div>
                    ` : ''}
                    <div class="grid grid-cols-2 gap-3 text-sm">
                        <div class="flex items-center space-x-1">
                            <i data-lucide="tag" class="w-3 h-3 text-gray-400"></i>
                            <span class="text-gray-600">${product.category}</span>
                        </div>
                        <div class="flex items-center space-x-1">
                            <i data-lucide="ruler" class="w-3 h-3 text-gray-400"></i>
                            <span class="text-gray-600">${product.size}</span>
                        </div>
                        <div class="flex items-center space-x-1">
                            <i data-lucide="palette" class="w-3 h-3 text-gray-400"></i>
                            <span class="text-gray-600">${product.color}</span>
                        </div>
                        <div class="flex items-center space-x-1">
                            <i data-lucide="package" class="w-3 h-3 text-gray-400"></i>
                            <span class="font-medium text-emerald-600">${product.stock} in stock</span>
                        </div>
                    </div>
                </div>
            </div>
        `;

        div.querySelector('.edit-product').addEventListener('click', () => {
            this.openProductModal(product);
        });

        div.querySelector('.delete-product').addEventListener('click', () => {
            this.deleteProduct(product.id);
        });

        return div;
    }

    deleteProduct(id) {
        if (confirm('Are you sure you want to delete this product?')) {
            this.products = this.products.filter(p => p.id !== id);
            this.saveData();
            this.renderProducts();
            this.renderProductsManage();
            this.updateStats();
            this.showToast('Product deleted successfully!');
        }
    }

    updateCategoryFilter() {
        const filter = document.getElementById('categoryFilter');
        const categories = [...new Set(this.products.map(p => p.category))];
        
        filter.innerHTML = '<option value="">All Categories</option>';
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            filter.appendChild(option);
        });

        filter.addEventListener('change', (e) => {
            this.filterProductsManage(document.getElementById('productSearchManage').value, e.target.value);
        });
    }

    filterProducts(searchTerm) {
        const products = document.querySelectorAll('#productGrid > div');
        products.forEach(product => {
            const name = product.querySelector('h3').textContent.toLowerCase();
            if (name.includes(searchTerm.toLowerCase())) {
                product.style.display = 'block';
            } else {
                product.style.display = 'none';
            }
        });
    }

    filterProductsManage(searchTerm, category = '') {
        const products = document.querySelectorAll('#productsGrid > div');
        products.forEach(product => {
            const name = product.querySelector('h3').textContent.toLowerCase();
            const productCategory = product.querySelector('[data-lucide="tag"]').nextElementSibling.textContent;
            
            const matchesSearch = name.includes(searchTerm.toLowerCase());
            const matchesCategory = !category || productCategory === category;
            
            if (matchesSearch && matchesCategory) {
                product.style.display = 'block';
            } else {
                product.style.display = 'none';
            }
        });
    }

    renderOrders() {
        const tbody = document.getElementById('ordersTableBody');
        tbody.innerHTML = '';

        this.orders.forEach(order => {
            const items = JSON.parse(order.items || '[]');
            const row = document.createElement('tr');
            row.className = 'hover:bg-gray-50';
            row.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">#${order.id.toString().padStart(4, '0')}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <div>
                        <div class="text-sm font-medium text-gray-900 flex items-center">
                            <i data-lucide="user" class="w-4 h-4 mr-2 text-gray-400"></i>
                            ${order.customer_name}
                        </div>
                        <div class="text-sm text-gray-500 flex items-center mt-1">
                            <i data-lucide="phone" class="w-3 h-3 mr-2 text-gray-400"></i>
                            ${order.customer_phone}
                        </div>
                    </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${items.length} items</td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm font-medium text-gray-900">₹${order.total_amount.toLocaleString()}</div>
                    ${order.discount_amount > 0 ? `<div class="text-xs text-emerald-600">₹${order.discount_amount} saved</div>` : ''}
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <span class="badge-${order.status === 'completed' ? 'success' : 'warning'}">${order.status}</span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div class="flex items-center">
                        <i data-lucide="clock" class="w-4 h-4 mr-2 text-gray-400"></i>
                        ${new Date(order.created_at).toLocaleString('en-IN', {
                            timeZone: 'Asia/Kolkata',
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                        })}
                    </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <button class="view-order text-blue-600 hover:text-blue-900 flex items-center">
                        <i data-lucide="eye" class="w-4 h-4 mr-1"></i>
                        View
                    </button>
                </td>
            `;

            row.querySelector('.view-order').addEventListener('click', () => {
                this.viewOrder(order);
            });

            tbody.appendChild(row);
        });

        this.updateOrderStats();
        this.initializeLucide();
    }

    viewOrder(order) {
        const items = JSON.parse(order.items || '[]');
        const container = document.getElementById('orderDetails');
        
        container.innerHTML = `
            <div class="space-y-6">
                <div class="flex justify-between items-center">
                    <h4 class="text-lg font-semibold">Order #${order.id.toString().padStart(4, '0')}</h4>
                    <span class="badge-${order.status === 'completed' ? 'success' : 'warning'}">${order.status}</span>
                </div>
                
                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <h5 class="font-medium text-gray-900 mb-2">Customer Details</h5>
                        <p class="text-sm text-gray-600">${order.customer_name}</p>
                        <p class="text-sm text-gray-600">${order.customer_phone}</p>
                    </div>
                    <div>
                        <h5 class="font-medium text-gray-900 mb-2">Order Info</h5>
                        <p class="text-sm text-gray-600">Date: ${new Date(order.created_at).toLocaleString('en-IN', {
                            timeZone: 'Asia/Kolkata',
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                        })}</p>
                        <p class="text-sm text-gray-600">Payment: ${order.payment_method}</p>
                    </div>
                </div>

                <div>
                    <h5 class="font-medium text-gray-900 mb-3">Items</h5>
                    <div class="space-y-2">
                        ${items.map(item => `
                            <div class="flex justify-between items-center py-2 border-b border-gray-100">
                                <div>
                                    <div class="font-medium">${item.name}</div>
                                    <div class="text-sm text-gray-500">${item.size} • ${item.color}</div>
                                </div>
                                <div class="text-right">
                                    <div class="font-medium">₹${(this.calculateDiscountedPrice(item) * item.quantity).toLocaleString()}</div>
                                    <div class="text-sm text-gray-500">${item.quantity}x ₹${this.calculateDiscountedPrice(item)}</div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="border-t pt-4">
                    <div class="flex justify-between items-center text-lg font-bold">
                        <span>Total:</span>
                        <span>₹${order.total_amount.toLocaleString()}</span>
                    </div>
                    ${order.discount_amount > 0 ? `
                    <div class="flex justify-between items-center text-sm text-emerald-600">
                        <span>Discount:</span>
                        <span>₹${order.discount_amount}</span>
                    </div>
                    ` : ''}
                </div>
            </div>
        `;

        document.getElementById('orderModal').classList.remove('hidden');
    }

    closeOrderModal() {
        document.getElementById('orderModal').classList.add('hidden');
    }

    updateOrderStats() {
        const totalOrders = this.orders.length;
        const totalRevenue = this.orders.reduce((sum, order) => sum + order.total_amount, 0);
        
        document.getElementById('totalOrders').textContent = totalOrders;
        document.getElementById('totalRevenue').textContent = `₹${totalRevenue.toLocaleString()}`;
    }

    updateStats() {
        document.getElementById('productCount').textContent = this.products.length;
        const inventoryValue = this.products.reduce((sum, product) => sum + (product.price * product.stock), 0);
        document.getElementById('inventoryValue').textContent = `₹${inventoryValue.toLocaleString()}`;
    }

    exportProductsCSV() {
        const csv = Papa.unparse(this.products);
        this.downloadCSV(csv, 'products.csv');
        this.showToast('Products CSV downloaded successfully!');
    }

    exportOrdersCSV() {
        const ordersData = this.orders.map(order => {
            const items = JSON.parse(order.items || '[]');
            const itemsText = items.map(item => `${item.name} (${item.quantity}x ₹${this.calculateDiscountedPrice(item)})`).join('; ');
            const finalAmount = order.total_amount - (order.discount_amount || 0);
            const date = new Date(order.created_at).toLocaleString('en-IN', {
                timeZone: 'Asia/Kolkata',
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });

            return {
                'Order ID': `#${order.id.toString().padStart(4, '0')}`,
                'Customer Name': order.customer_name,
                'Customer Phone': order.customer_phone,
                'Total Amount': order.total_amount,
                'Discount Amount': order.discount_amount || 0,
                'Final Amount': finalAmount,
                'Status': order.status,
                'Payment Method': order.payment_method || 'UPI',
                'Items': itemsText,
                'Date': date
            };
        });

        const csv = Papa.unparse(ordersData);
        this.downloadCSV(csv, 'orders.csv');
        this.showToast('Orders CSV downloaded successfully!');
    }

    downloadAllData() {
        this.exportProductsCSV();
        setTimeout(() => {
            this.exportOrdersCSV();
        }, 1000);
    }

    downloadCSV(csv, filename) {
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    importCSV(file) {
        Papa.parse(file, {
            header: true,
            complete: (results) => {
                const importedProducts = results.data.map(row => ({
                    id: Date.now() + Math.random(),
                    name: row.Name || row.name,
                    description: row.Description || row.description || '',
                    price: parseFloat(row.Price || row.price) || 0,
                    discount: parseFloat(row.Discount || row.discount) || 0,
                    category: row.Category || row.category || '',
                    size: row.Size || row.size || '',
                    color: row.Color || row.color || '',
                    stock: parseInt(row.Stock || row.stock) || 0
                })).filter(p => p.name);

                this.products = [...this.products, ...importedProducts];
                this.saveData();
                this.renderProducts();
                this.renderProductsManage();
                this.updateStats();
                this.showToast(`${importedProducts.length} products imported successfully!`);
            }
        });
    }

    saveData() {
        localStorage.setItem('products', JSON.stringify(this.products));
        localStorage.setItem('orders', JSON.stringify(this.orders));
    }

    showToast(message) {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = 'bg-gray-900 text-white text-sm px-4 py-2 rounded shadow-lg toast-enter';
        toast.textContent = message;
        container.appendChild(toast);

        setTimeout(() => {
            if (container.contains(toast)) {
                container.removeChild(toast);
            }
        }, 3000);
    }

    setupScrollEffects() {
        const nav = document.getElementById('mainNav');
        if (nav) {
            window.addEventListener('scroll', () => {
                if (window.scrollY > 10) {
                    nav.classList.add('scrolled');
                } else {
                    nav.classList.remove('scrolled');
                }
            });
        }
    }

    initializeLucide() {
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ClothCraftApp();
});
