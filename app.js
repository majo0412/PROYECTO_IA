// ========================================
// SISTEMA DE GESTIÓN DE INVENTARIOS
// Sistema completo de inventario empresarial con roles
// Tecnologías: JavaScript Vanilla, localStorage
// ========================================

// ============================================
// SECCIÓN 1: CONFIGURACIÓN Y CONSTANTES
// ============================================

/**
 * Claves para almacenamiento en localStorage
 * Cada clave almacena un tipo diferente de dato del sistema
 */
const STORAGE_KEYS = {
    USERS: 'inventory_users',           // Array de usuarios del sistema
    PRODUCTS: 'inventory_products',     // Array de productos en inventario
    CATEGORIES: 'inventory_categories', // Array de categorías de productos
    MOVEMENTS: 'inventory_movements',   // Historial de movimientos (entradas/salidas)
    CURRENT_USER: 'inventory_current_user' // Usuario actualmente autenticado
};

/**
 * Usuario actual del sistema
 * Se carga desde localStorage al iniciar la aplicación
 */
let currentUser = null;

// ============================================
// SECCIÓN 2: INICIALIZACIÓN DEL SISTEMA
// ============================================

/**
 * Inicializa el sistema con datos predeterminados
 * Se ejecuta al cargar la aplicación por primera vez
 * Crea usuarios, categorías y productos de ejemplo si no existen
 */
function initializeSystem() {
    // ----- Inicializar Usuarios Predeterminados -----
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
        const defaultUsers = [
            {
                id: 1,
                username: 'admin',
                password: 'admin123',  // En producción, NUNCA almacenar passwords en texto plano
                role: 'admin',
                name: 'Administrador'
            },
            {
                id: 2,
                username: 'empleado1',
                password: 'emp123',
                role: 'empleado',
                name: 'Juan Pérez'
            }
        ];
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(defaultUsers));
    }

    // ----- Inicializar Categorías Predeterminadas -----
    if (!localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
        const defaultCategories = [
            { id: 1, name: 'Electrónica', description: 'Dispositivos y componentes electrónicos' },
            { id: 2, name: 'Ropa', description: 'Prendas de vestir' },
            { id: 3, name: 'Alimentos', description: 'Productos alimenticios' },
            { id: 4, name: 'Herramientas', description: 'Herramientas y equipos' },
            { id: 5, name: 'Oficina', description: 'Suministros de oficina' }
        ];
        localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(defaultCategories));
    }

    // ----- Inicializar Productos de Ejemplo -----
    if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
        const defaultProducts = [
            {
                id: 1,
                code: 'ELEC001',
                name: 'Laptop Dell XPS 15',
                description: 'Laptop de alto rendimiento',
                category: 'Electrónica',
                stock: 15,
                minStock: 5,  // Stock mínimo para alertas
                price: 1200.00
            },
            {
                id: 2,
                code: 'ELEC002',
                name: 'Mouse Logitech MX',
                description: 'Mouse inalámbrico ergonómico',
                category: 'Electrónica',
                stock: 3,      // Stock bajo - activará alerta
                minStock: 10,
                price: 45.00
            },
            {
                id: 3,
                code: 'ROPA001',
                name: 'Camisa Polo',
                description: 'Camisa polo de algodón',
                category: 'Ropa',
                stock: 50,
                minStock: 20,
                price: 25.00
            }
        ];
        localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(defaultProducts));
    }

    // ----- Inicializar Array Vacío de Movimientos -----
    if (!localStorage.getItem(STORAGE_KEYS.MOVEMENTS)) {
        localStorage.setItem(STORAGE_KEYS.MOVEMENTS, JSON.stringify([]));
    }
}

// ============================================
// SECCIÓN 3: GESTIÓN DE USUARIOS Y AUTENTICACIÓN
// ============================================

/**
 * Autentica un usuario en el sistema
 * @param {string} username - Nombre de usuario
 * @param {string} password - Contraseña del usuario
 * @returns {boolean} - true si login exitoso, false si falla
 */
function login(username, password) {
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS));
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
        // Guardar usuario actual en memoria y localStorage
        currentUser = user;
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
        return true;
    }
    return false;
}

/**
 * Cierra la sesión del usuario actual
 * Limpia el usuario de memoria y localStorage
 */
function logout() {
    currentUser = null;
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    showScreen('login');
}

/**
 * Verifica si hay una sesión activa guardada
 * Se ejecuta al cargar la página para mantener sesiones
 * @returns {boolean} - true si hay sesión activa
 */
function checkSession() {
    const savedUser = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        return true;
    }
    return false;
}

// ============================================
// SECCIÓN 4: GESTIÓN DE PRODUCTOS (CRUD)
// ============================================

/**
 * Obtiene todos los productos del localStorage
 * @returns {Array} - Array de objetos producto
 */
function getProducts() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS)) || [];
}

/**
 * Guarda el array de productos en localStorage
 * @param {Array} products - Array de productos a guardar
 */
function saveProducts(products) {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
}

/**
 * Agrega un nuevo producto al inventario
 * @param {Object} productData - Datos del producto (code, name, category, etc.)
 * @returns {Object} - El producto creado con ID y timestamp
 */
function addProduct(productData) {
    const products = getProducts();
    const newProduct = {
        id: Date.now(),  // ID único basado en timestamp
        ...productData,
        createdAt: new Date().toISOString()
    };
    products.push(newProduct);
    saveProducts(products);
    return newProduct;
}

/**
 * Actualiza un producto existente
 * @param {number} id - ID del producto a actualizar
 * @param {Object} productData - Nuevos datos del producto
 * @returns {boolean} - true si se actualizó, false si no se encontró
 */
function updateProduct(id, productData) {
    const products = getProducts();
    const index = products.findIndex(p => p.id === id);
    
    if (index !== -1) {
        // Mantener el ID original y agregar timestamp de actualización
        products[index] = { 
            ...products[index], 
            ...productData, 
            updatedAt: new Date().toISOString() 
        };
        saveProducts(products);
        return true;
    }
    return false;
}

/**
 * Elimina un producto del inventario
 * Solo accesible para usuarios con rol 'admin'
 * @param {number} id - ID del producto a eliminar
 */
function deleteProduct(id) {
    const products = getProducts();
    const filtered = products.filter(p => p.id !== id);
    saveProducts(filtered);
}

/**
 * Busca un producto por su ID
 * @param {number} id - ID del producto
 * @returns {Object|undefined} - Objeto producto o undefined si no existe
 */
function getProductById(id) {
    const products = getProducts();
    return products.find(p => p.id === id);
}

// ============================================
// SECCIÓN 5: GESTIÓN DE CATEGORÍAS
// ============================================

/**
 * Obtiene todas las categorías del localStorage
 * @returns {Array} - Array de objetos categoría
 */
function getCategories() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES)) || [];
}

/**
 * Guarda el array de categorías en localStorage
 * @param {Array} categories - Array de categorías a guardar
 */
function saveCategories(categories) {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
}

/**
 * Agrega una nueva categoría
 * Solo accesible para usuarios con rol 'admin'
 * @param {Object} categoryData - Datos de la categoría (name, description)
 * @returns {Object} - La categoría creada con ID
 */
function addCategory(categoryData) {
    const categories = getCategories();
    const newCategory = {
        id: Date.now(),
        ...categoryData
    };
    categories.push(newCategory);
    saveCategories(categories);
    return newCategory;
}

/**
 * Elimina una categoría
 * Solo permite eliminar si no hay productos asociados
 * @param {number} id - ID de la categoría a eliminar
 */
function deleteCategory(id) {
    const categories = getCategories();
    const filtered = categories.filter(c => c.id !== id);
    saveCategories(filtered);
}

// ============================================
// SECCIÓN 6: GESTIÓN DE MOVIMIENTOS DE INVENTARIO
// ============================================

/**
 * Obtiene todos los movimientos del localStorage
 * @returns {Array} - Array de objetos movimiento
 */
function getMovements() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.MOVEMENTS)) || [];
}

/**
 * Guarda el array de movimientos en localStorage
 * @param {Array} movements - Array de movimientos a guardar
 */
function saveMovements(movements) {
    localStorage.setItem(STORAGE_KEYS.MOVEMENTS, JSON.stringify(movements));
}

/**
 * Registra un nuevo movimiento de inventario
 * Automáticamente actualiza el stock del producto afectado
 * @param {Object} movementData - Datos del movimiento
 * @returns {Object} - El movimiento creado con timestamp y usuario
 */
function addMovement(movementData) {
    const movements = getMovements();
    const newMovement = {
        id: Date.now(),
        ...movementData,
        date: new Date().toISOString(),  // Timestamp del movimiento
        user: currentUser.name           // Usuario que realizó el movimiento
    };
    movements.push(newMovement);
    saveMovements(movements);

    // CRÍTICO: Actualizar stock del producto automáticamente
    updateProductStock(movementData.productId, movementData.quantity, movementData.type);
    
    return newMovement;
}

/**
 * Actualiza el stock de un producto según el tipo de movimiento
 * ENTRADA: Incrementa el stock
 * SALIDA: Decrementa el stock
 * @param {number} productId - ID del producto
 * @param {number} quantity - Cantidad a mover
 * @param {string} type - 'entrada' o 'salida'
 */
function updateProductStock(productId, quantity, type) {
    const products = getProducts();
    const product = products.find(p => p.id === productId);
    
    if (product) {
        if (type === 'entrada') {
            product.stock += quantity;  // Sumar para entradas
        } else if (type === 'salida') {
            product.stock -= quantity;  // Restar para salidas
        }
        saveProducts(products);
    }
}

// ============================================
// SECCIÓN 7: ESTADÍSTICAS Y ANÁLISIS
// ============================================

/**
 * Calcula estadísticas clave para el dashboard
 * @returns {Object} - Objeto con métricas: totalProducts, totalValue, lowStock, todayMovements
 */
function getDashboardStats() {
    const products = getProducts();
    const movements = getMovements();
    
    const stats = {
        // Total de productos en el sistema
        totalProducts: products.length,
        
        // Valor total del inventario (suma de stock × precio)
        totalValue: products.reduce((sum, p) => sum + (p.stock * p.price), 0),
        
        // Cantidad de productos con stock bajo o igual al mínimo
        lowStock: products.filter(p => p.stock <= p.minStock).length,
        
        // Movimientos registrados hoy
        todayMovements: movements.filter(m => {
            const today = new Date().toDateString();
            const movementDate = new Date(m.date).toDateString();
            return today === movementDate;
        }).length
    };
    
    return stats;
}

/**
 * Obtiene los productos con stock bajo
 * @returns {Array} - Array con los primeros 5 productos con stock <= minStock
 */
function getLowStockProducts() {
    const products = getProducts();
    return products.filter(p => p.stock <= p.minStock).slice(0, 5);
}

/**
 * Obtiene los movimientos más recientes
 * @returns {Array} - Array con los últimos 5 movimientos (más reciente primero)
 */
function getRecentMovements() {
    const movements = getMovements();
    return movements.slice(-5).reverse();
}

// ============================================
// SECCIÓN 8: INTERFAZ DE USUARIO - NAVEGACIÓN
// ============================================

/**
 * Cambia entre pantalla de login y aplicación principal
 * @param {string} screen - 'login' o 'main'
 */
function showScreen(screen) {
    const loginScreen = document.getElementById('loginScreen');
    const mainApp = document.getElementById('mainApp');
    
    if (screen === 'login') {
        loginScreen.classList.remove('hidden');
        mainApp.classList.add('hidden');
    } else {
        loginScreen.classList.add('hidden');
        mainApp.classList.remove('hidden');
        updateUIForRole();        // Ajustar UI según rol del usuario
        showView('dashboard');     // Mostrar dashboard por defecto
    }
}

/**
 * Cambia entre diferentes vistas de la aplicación
 * @param {string} viewName - 'dashboard', 'products', 'movements', o 'categories'
 */
function showView(viewName) {
    // Ocultar todas las vistas
    const views = document.querySelectorAll('.view-content');
    views.forEach(view => view.classList.add('hidden'));
    
    // Mostrar vista seleccionada
    const selectedView = document.getElementById(`${viewName}View`);
    if (selectedView) {
        selectedView.classList.remove('hidden');
    }
    
    // Actualizar navegación activa
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => link.classList.remove('active'));
    
    const activeLink = document.querySelector(`[data-view="${viewName}"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }
    
    // Cargar datos específicos de la vista
    switch(viewName) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'products':
            loadProducts();
            break;
        case 'movements':
            loadMovements();
            break;
        case 'categories':
            loadCategories();
            break;
    }
}

/**
 * Ajusta la interfaz según el rol del usuario actual
 * Admin: Ve todas las opciones
 * Empleado: Ve opciones limitadas (sin eliminar productos ni gestionar categorías)
 */
function updateUIForRole() {
    const isAdmin = currentUser.role === 'admin';
    
    // Elementos que solo ve el admin
    const categoriesNav = document.getElementById('categoriesNav');
    const addProductBtn = document.getElementById('addProductBtn');
    
    if (isAdmin) {
        categoriesNav.classList.remove('hidden');
        if (addProductBtn) addProductBtn.classList.remove('hidden');
    } else {
        categoriesNav.classList.add('hidden');
        if (addProductBtn) addProductBtn.classList.add('hidden');
    }
    
    // Actualizar nombre de usuario en la interfaz
    document.getElementById('userNameDisplay').textContent = currentUser.name;
}

// ============================================
// SECCIÓN 9: VISTA DASHBOARD
// ============================================

/**
 * Carga y muestra todos los datos del dashboard
 * Incluye: estadísticas, productos con stock bajo, movimientos recientes
 */
function loadDashboard() {
    // ----- Cargar Estadísticas -----
    const stats = getDashboardStats();
    
    document.getElementById('totalProducts').textContent = stats.totalProducts;
    document.getElementById('totalValue').textContent = `$${stats.totalValue.toFixed(2)}`;
    document.getElementById('lowStock').textContent = stats.lowStock;
    document.getElementById('todayMovements').textContent = stats.todayMovements;
    
    // ----- Cargar Lista de Productos con Stock Bajo -----
    const lowStockProducts = getLowStockProducts();
    const lowStockList = document.getElementById('lowStockList');
    
    if (lowStockProducts.length === 0) {
        lowStockList.innerHTML = '<p class="text-gray-500 text-sm">No hay productos con stock bajo</p>';
    } else {
        lowStockList.innerHTML = lowStockProducts.map(product => `
            <div class="flex justify-between items-center py-3 border-b border-gray-200 last:border-0">
                <div>
                    <p class="font-medium">${product.name}</p>
                    <p class="text-sm text-gray-600">${product.code}</p>
                </div>
                <div class="text-right">
                    <span class="badge badge-warning">${product.stock} unidades</span>
                    <p class="text-xs text-gray-500 mt-1">Mín: ${product.minStock}</p>
                </div>
            </div>
        `).join('');
    }
    
    // ----- Cargar Movimientos Recientes -----
    const recentMovements = getRecentMovements();
    const movementsList = document.getElementById('recentMovements');
    
    if (recentMovements.length === 0) {
        movementsList.innerHTML = '<p class="text-gray-500 text-sm">No hay movimientos recientes</p>';
    } else {
        movementsList.innerHTML = recentMovements.map(movement => {
            const product = getProductById(movement.productId);
            const typeClass = movement.type === 'entrada' ? 'badge-success' : 'badge-danger';
            const typeText = movement.type === 'entrada' ? 'Entrada' : 'Salida';
            
            return `
                <div class="flex justify-between items-center py-3 border-b border-gray-200 last:border-0">
                    <div>
                        <p class="font-medium">${product ? product.name : 'Producto eliminado'}</p>
                        <p class="text-sm text-gray-600">${new Date(movement.date).toLocaleString('es')}</p>
                    </div>
                    <div class="text-right">
                        <span class="badge ${typeClass}">${typeText}</span>
                        <p class="text-sm font-medium mt-1">${movement.quantity} unidades</p>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    // Actualizar fecha y hora
    updateDateTime();
}

/**
 * Actualiza la fecha y hora mostrada en el dashboard
 */
function updateDateTime() {
    const now = new Date();
    document.getElementById('currentDate').textContent = now.toLocaleDateString('es', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    document.getElementById('currentTime').textContent = now.toLocaleTimeString('es');
}

// ============================================
// SECCIÓN 10: VISTA PRODUCTOS
// ============================================

/**
 * Carga y renderiza la tabla de productos
 * Aplica filtros activos (búsqueda, categoría, stock)
 */
function loadProducts() {
    const products = getProducts();
    const tbody = document.getElementById('productsTableBody');
    
    // ----- Obtener Valores de Filtros -----
    const searchTerm = document.getElementById('searchProduct').value.toLowerCase();
    const categoryFilter = document.getElementById('filterCategory').value;
    const stockFilter = document.getElementById('filterStock').value;
    
    // ----- Aplicar Filtros -----
    let filteredProducts = products.filter(product => {
        // Filtro de búsqueda (nombre o código)
        const matchesSearch = product.name.toLowerCase().includes(searchTerm) || 
                             product.code.toLowerCase().includes(searchTerm);
        
        // Filtro de categoría
        const matchesCategory = !categoryFilter || product.category === categoryFilter;
        
        // Filtro de stock
        let matchesStock = true;
        if (stockFilter === 'low') {
            matchesStock = product.stock <= product.minStock;
        } else if (stockFilter === 'normal') {
            matchesStock = product.stock > product.minStock && product.stock <= product.minStock * 2;
        } else if (stockFilter === 'high') {
            matchesStock = product.stock > product.minStock * 2;
        }
        
        return matchesSearch && matchesCategory && matchesStock;
    });
    
    // ----- Renderizar Tabla -----
    if (filteredProducts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center py-8 text-gray-500">No se encontraron productos</td></tr>';
        return;
    }
    
    tbody.innerHTML = filteredProducts.map(product => {
        // Determinar clase de badge según nivel de stock
        const stockStatus = product.stock <= product.minStock ? 'badge-danger' : 
                           product.stock <= product.minStock * 2 ? 'badge-warning' : 'badge-success';
        const totalValue = product.stock * product.price;
        
        return `
            <tr>
                <td><span class="font-mono text-sm">${product.code}</span></td>
                <td><span class="font-medium">${product.name}</span></td>
                <td><span class="badge badge-info">${product.category}</span></td>
                <td><span class="badge ${stockStatus}">${product.stock}</span></td>
                <td><span class="text-green-600 font-medium">$${product.price.toFixed(2)}</span></td>
                <td><span class="font-bold">$${totalValue.toFixed(2)}</span></td>
                <td>
                    <div class="flex gap-2">
                        <button onclick="editProduct(${product.id})" class="text-blue-600 hover:text-blue-800">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                            </svg>
                        </button>
                        ${currentUser.role === 'admin' ? `
                        <button onclick="confirmDeleteProduct(${product.id})" class="text-red-600 hover:text-red-800">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                            </svg>
                        </button>
                        ` : ''}
                    </div>
                </td>
            </tr>
        `;
    }).join('');
    
    // Cargar categorías para filtro dropdown
    loadCategoryFilter();
}

/**
 * Carga las categorías en los selectores de filtro
 */
function loadCategoryFilter() {
    const categories = getCategories();
    const filterSelect = document.getElementById('filterCategory');
    const productCategorySelect = document.getElementById('productCategory');
    
    const options = categories.map(cat => 
        `<option value="${cat.name}">${cat.name}</option>`
    ).join('');
    
    if (filterSelect) {
        filterSelect.innerHTML = '<option value="">Todas las categorías</option>' + options;
    }
    
    if (productCategorySelect) {
        productCategorySelect.innerHTML = '<option value="">Seleccione una categoría</option>' + options;
    }
}

/**
 * Abre el modal para crear o editar producto
 * @param {Object|null} product - Producto a editar, o null para nuevo producto
 */
function openProductModal(product = null) {
    const modal = document.getElementById('productModal');
    const form = document.getElementById('productForm');
    const title = document.getElementById('productModalTitle');
    
    form.reset();
    loadCategoryFilter();
    
    if (product) {
        // Modo edición: prellenar formulario
        title.textContent = 'Editar Producto';
        document.getElementById('productId').value = product.id;
        document.getElementById('productCode').value = product.code;
        document.getElementById('productName').value = product.name;
        document.getElementById('productDescription').value = product.description || '';
        document.getElementById('productCategory').value = product.category;
        document.getElementById('productStock').value = product.stock;
        document.getElementById('productMinStock').value = product.minStock;
        document.getElementById('productPrice').value = product.price;
    } else {
        // Modo creación: formulario vacío
        title.textContent = 'Nuevo Producto';
        document.getElementById('productId').value = '';
    }
    
    modal.classList.add('active');
}

/**
 * Cierra el modal de producto
 */
function closeProductModal() {
    document.getElementById('productModal').classList.remove('active');
}

/**
 * Abre el modal de edición para un producto específico
 * @param {number} id - ID del producto a editar
 */
function editProduct(id) {
    const product = getProductById(id);
    if (product) {
        openProductModal(product);
    }
}

/**
 * Solicita confirmación y elimina un producto
 * Solo disponible para administradores
 * @param {number} id - ID del producto a eliminar
 */
function confirmDeleteProduct(id) {
    if (confirm('¿Está seguro de eliminar este producto? Esta acción no se puede deshacer.')) {
        deleteProduct(id);
        loadProducts();
        showNotification('Producto eliminado exitosamente', 'success');
    }
}

// ============================================
// SECCIÓN 11: VISTA MOVIMIENTOS
// ============================================

/**
 * Carga y renderiza la tabla de movimientos
 * Aplica filtros activos (tipo, rango de fechas)
 */
function loadMovements() {
    const movements = getMovements();
    const tbody = document.getElementById('movementsTableBody');
    
    // ----- Obtener Valores de Filtros -----
    const typeFilter = document.getElementById('filterMovementType').value;
    const dateFrom = document.getElementById('filterDateFrom').value;
    const dateTo = document.getElementById('filterDateTo').value;
    
    // ----- Aplicar Filtros -----
    let filteredMovements = movements.filter(movement => {
        // Filtro por tipo (entrada/salida)
        const matchesType = !typeFilter || movement.type === typeFilter;
        
        // Filtro por rango de fechas
        let matchesDate = true;
        if (dateFrom || dateTo) {
            const movementDate = new Date(movement.date).toISOString().split('T')[0];
            if (dateFrom && movementDate < dateFrom) matchesDate = false;
            if (dateTo && movementDate > dateTo) matchesDate = false;
        }
        
        return matchesType && matchesDate;
    });
    
    filteredMovements.reverse(); // Mostrar más recientes primero
    
    // ----- Renderizar Tabla -----
    if (filteredMovements.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center py-8 text-gray-500">No se encontraron movimientos</td></tr>';
        return;
    }
    
    tbody.innerHTML = filteredMovements.map(movement => {
        const product = getProductById(movement.productId);
        const typeClass = movement.type === 'entrada' ? 'badge-success' : 'badge-danger';
        const typeText = movement.type === 'entrada' ? 'Entrada' : 'Salida';
        
        return `
            <tr>
                <td>${new Date(movement.date).toLocaleString('es')}</td>
                <td><span class="badge ${typeClass}">${typeText}</span></td>
                <td>${product ? product.name : 'Producto eliminado'}</td>
                <td><span class="font-bold">${movement.quantity}</span></td>
                <td>${movement.user}</td>
                <td>${movement.reason}</td>
            </tr>
        `;
    }).join('');
}

/**
 * Abre el modal para registrar un movimiento
 * @param {string} type - 'entrada' o 'salida'
 */
function openMovementModal(type) {
    const modal = document.getElementById('movementModal');
    const title = document.getElementById('movementModalTitle');
    const form = document.getElementById('movementForm');
    const reasonSelect = document.getElementById('movementReason');
    
    form.reset();
    document.getElementById('movementType').value = type;
    
    title.textContent = type === 'entrada' ? 'Registrar Entrada' : 'Registrar Salida';
    
    // ----- Cargar Lista de Productos -----
    const products = getProducts();
    const productSelect = document.getElementById('movementProduct');
    productSelect.innerHTML = '<option value="">Seleccione un producto</option>' + 
        products.map(p => `<option value="${p.id}">${p.name} (${p.code})</option>`).join('');
    
    // ----- Cargar Motivos Según Tipo de Movimiento -----
    if (type === 'entrada') {
        reasonSelect.innerHTML = `
            <option value="">Seleccione un motivo</option>
            <option value="Compra">Compra</option>
            <option value="Devolución">Devolución</option>
            <option value="Ajuste de inventario">Ajuste de inventario</option>
            <option value="Donación">Donación</option>
        `;
    } else {
        reasonSelect.innerHTML = `
            <option value="">Seleccione un motivo</option>
            <option value="Venta">Venta</option>
            <option value="Pérdida">Pérdida</option>
            <option value="Daño">Daño</option>
            <option value="Ajuste de inventario">Ajuste de inventario</option>
            <option value="Uso interno">Uso interno</option>
        `;
    }
    
    modal.classList.add('active');
}

/**
 * Cierra el modal de movimiento
 */
function closeMovementModal() {
    document.getElementById('movementModal').classList.remove('active');
}

// ============================================
// SECCIÓN 12: VISTA CATEGORÍAS
// ============================================

/**
 * Carga y muestra las categorías en formato de grid
 * Solo disponible para administradores
 */
function loadCategories() {
    const categories = getCategories();
    const grid = document.getElementById('categoriesGrid');
    
    grid.innerHTML = categories.map(category => {
        const productCount = getProducts().filter(p => p.category === category.name).length;
        
        return `
            <div class="card">
                <div class="flex justify-between items-start mb-4">
                    <h3 class="text-xl font-bold">${category.name}</h3>
                    <button onclick="confirmDeleteCategory(${category.id})" class="text-red-600 hover:text-red-800">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                        </svg>
                    </button>
                </div>
                <p class="text-gray-600 mb-4">${category.description || 'Sin descripción'}</p>
                <div class="text-sm text-gray-500">
                    <span class="badge badge-info">${productCount} productos</span>
                </div>
            </div>
        `;
    }).join('');
}

/**
 * Abre el modal para crear categoría
 */
function openCategoryModal() {
    const modal = document.getElementById('categoryModal');
    document.getElementById('categoryForm').reset();
    modal.classList.add('active');
}

/**
 * Cierra el modal de categoría
 */
function closeCategoryModal() {
    document.getElementById('categoryModal').classList.remove('active');
}

/**
 * Solicita confirmación y elimina una categoría
 * No permite eliminar si tiene productos asociados
 * @param {number} id - ID de la categoría a eliminar
 */
function confirmDeleteCategory(id) {
    const category = getCategories().find(c => c.id === id);
    const productCount = getProducts().filter(p => p.category === category.name).length;
    
    if (productCount > 0) {
        alert(`No se puede eliminar la categoría "${category.name}" porque tiene ${productCount} productos asociados.`);
        return;
    }
    
    if (confirm(`¿Está seguro de eliminar la categoría "${category.name}"?`)) {
        deleteCategory(id);
        loadCategories();
        showNotification('Categoría eliminada exitosamente', 'success');
    }
}

// ============================================
// SECCIÓN 13: SISTEMA DE NOTIFICACIONES
// ============================================

/**
 * Muestra una notificación toast temporal
 * @param {string} message - Mensaje a mostrar
 * @param {string} type - 'success', 'error', o 'info'
 */
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 px-6 py-4 rounded-lg shadow-lg text-white z-50 fade-in ${
        type === 'success' ? 'bg-green-500' : 
        type === 'error' ? 'bg-red-500' : 
        'bg-blue-500'
    }`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Auto-remover después de 3 segundos
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// ============================================
// SECCIÓN 14: EVENT LISTENERS E INICIALIZACIÓN
// ============================================

/**
 * Inicializa la aplicación cuando el DOM está listo
 * Configura todos los event listeners y verifica sesión
 */
document.addEventListener('DOMContentLoaded', function() {
    // Inicializar datos del sistema
    initializeSystem();
    
    // Verificar si hay sesión activa guardada
    if (checkSession()) {
        showScreen('main');
    } else {
        showScreen('login');
    }
    
    // ----- Event Listener: Formulario de Login -----
    document.getElementById('loginForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const username = document.getElementById('loginUsername').value;
        const password = document.getElementById('loginPassword').value;
        
        if (login(username, password)) {
            showScreen('main');
            showNotification('Bienvenido ' + currentUser.name, 'success');
        } else {
            showNotification('Usuario o contraseña incorrectos', 'error');
        }
    });
    
    // ----- Event Listener: Botón de Logout -----
    document.getElementById('logoutBtn').addEventListener('click', logout);
    
    // ----- Event Listeners: Navegación -----
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const view = this.getAttribute('data-view');
            showView(view);
        });
    });
    
    // ----- Event Listener: Formulario de Producto -----
    document.getElementById('productForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const productData = {
            code: document.getElementById('productCode').value,
            name: document.getElementById('productName').value,
            description: document.getElementById('productDescription').value,
            category: document.getElementById('productCategory').value,
            stock: parseInt(document.getElementById('productStock').value),
            minStock: parseInt(document.getElementById('productMinStock').value),
            price: parseFloat(document.getElementById('productPrice').value)
        };
        
        const productId = document.getElementById('productId').value;
        
        if (productId) {
            // Actualizar producto existente
            updateProduct(parseInt(productId), productData);
            showNotification('Producto actualizado exitosamente', 'success');
        } else {
            // Crear nuevo producto
            addProduct(productData);
            showNotification('Producto creado exitosamente', 'success');
        }
        
        closeProductModal();
        loadProducts();
    });
    
    // ----- Event Listener: Formulario de Movimiento -----
    document.getElementById('movementForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const type = document.getElementById('movementType').value;
        const productId = parseInt(document.getElementById('movementProduct').value);
        const quantity = parseInt(document.getElementById('movementQuantity').value);
        const reason = document.getElementById('movementReason').value;
        const notes = document.getElementById('movementNotes').value;
        
        // VALIDACIÓN: Verificar stock suficiente para salidas
        if (type === 'salida') {
            const product = getProductById(productId);
            if (product.stock < quantity) {
                showNotification('Stock insuficiente para realizar la salida', 'error');
                return;
            }
        }
        
        const movementData = {
            type,
            productId,
            quantity,
            reason,
            notes
        };
        
        addMovement(movementData);
        showNotification('Movimiento registrado exitosamente', 'success');
        closeMovementModal();
        loadMovements();
        
        // Refrescar dashboard si está visible
        if (!document.getElementById('dashboardView').classList.contains('hidden')) {
            loadDashboard();
        }
    });
    
    // ----- Event Listener: Formulario de Categoría -----
    document.getElementById('categoryForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const categoryData = {
            name: document.getElementById('categoryName').value,
            description: document.getElementById('categoryDescription').value
        };
        
        addCategory(categoryData);
        showNotification('Categoría creada exitosamente', 'success');
        closeCategoryModal();
        loadCategories();
    });
    
    // ----- Event Listener: Botón Agregar Producto -----
    const addProductBtn = document.getElementById('addProductBtn');
    if (addProductBtn) {
        addProductBtn.addEventListener('click', () => openProductModal());
    }
    
    // ----- Event Listeners: Botones de Movimiento -----
    document.getElementById('addEntryBtn').addEventListener('click', () => openMovementModal('entrada'));
    document.getElementById('addExitBtn').addEventListener('click', () => openMovementModal('salida'));
    
    // ----- Event Listener: Botón Agregar Categoría -----
    const addCategoryBtn = document.getElementById('addCategoryBtn');
    if (addCategoryBtn) {
        addCategoryBtn.addEventListener('click', openCategoryModal);
    }
    
    // ----- Event Listeners: Filtros de Productos -----
    document.getElementById('searchProduct').addEventListener('input', loadProducts);
    document.getElementById('filterCategory').addEventListener('change', loadProducts);
    document.getElementById('filterStock').addEventListener('change', loadProducts);
    
    // ----- Event Listeners: Filtros de Movimientos -----
    document.getElementById('filterMovementType').addEventListener('change', loadMovements);
    document.getElementById('filterDateFrom').addEventListener('change', loadMovements);
    document.getElementById('filterDateTo').addEventListener('change', loadMovements);
    
    // ----- Event Listener: Mostrar Stock Actual al Seleccionar Producto -----
    document.getElementById('movementProduct').addEventListener('change', function() {
        const productId = parseInt(this.value);
        if (productId) {
            const product = getProductById(productId);
            document.getElementById('currentStockValue').textContent = `${product.stock} unidades`;
            document.getElementById('currentStockInfo').classList.remove('hidden');
        } else {
            document.getElementById('currentStockInfo').classList.add('hidden');
        }
    });
    
    // ----- Actualizar Hora Cada Segundo -----
    setInterval(() => {
        if (!document.getElementById('dashboardView').classList.contains('hidden')) {
            updateDateTime();
        }
    }, 1000);
});

// ============================================
// FIN DEL SISTEMA DE GESTIÓN DE INVENTARIOS
// ============================================
