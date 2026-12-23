const products = [
    { id: 1, name: "Wireless Headphones", price: 899, category: "Electronics", image: "🎧" },
    { id: 2, name: "Smart Watch", price: 1499, category: "Electronics", image: "⌚" },
    { id: 3, name: "Running Shoes", price: 1199, category: "Fashion", image: "👟" },
    { id: 4, name: "Travel Backpack", price: 799, category: "Fashion", image: "🎒" },
    { id: 5, name: "Sunglasses", price: 499, category: "Accessories", image: "🕶️" },
    { id: 6, name: "Classic Wallet", price: 399, category: "Accessories", image: "👛" },
    { id: 7, name: "Coffee Mug", price: 249, category: "Lifestyle", image: "☕" },
    { id: 8, name: "Desk Lamp", price: 699, category: "Lifestyle", image: "💡" }
];

let cart = {};

try {
    const savedCart = JSON.parse(localStorage.getItem("shopease-cart") || "{}");

    if (savedCart && typeof savedCart === "object" && !Array.isArray(savedCart)) {
        products.forEach(product => {
            const quantity = Number(savedCart[product.id]);

            if (Number.isSafeInteger(quantity) && quantity > 0 && quantity <= 999) {
                cart[product.id] = quantity;
            }
        });
    }
} catch (error) {
    cart = {};
}

const productList = document.getElementById("product-list");
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const subtotalElement = document.getElementById("subtotal");
const deliveryElement = document.getElementById("delivery");
const totalElement = document.getElementById("total");
const searchInput = document.getElementById("search-input");
const categoryFilter = document.getElementById("category-filter");
const noProducts = document.getElementById("no-products");
const checkoutModal = document.getElementById("checkout-modal");

function formatPrice(amount) {
    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    });
}

function saveCart() {
    localStorage.setItem("shopease-cart", JSON.stringify(cart));
    renderCart();
}

function renderProducts() {
    const searchText = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;

    const filteredProducts = products.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(searchText);
        const matchesCategory = selectedCategory === "All" || product.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    productList.innerHTML = filteredProducts.map(product => `
        <article class="product-card">
            <div class="product-image">${product.image}</div>
            <div class="product-info">
                <span class="product-category">${product.category}</span>
                <h3>${product.name}</h3>
                <p class="product-price">${formatPrice(product.price)}</p>
                <button class="add-button" data-id="${product.id}">
                    Add to Cart +
                </button>
            </div>
        </article>
    `).join("");

    noProducts.hidden = filteredProducts.length !== 0;
}

function addToCart(id) {
    if (!products.some(product => product.id === id)) return;

    cart[id] = (cart[id] || 0) + 1;
    saveCart();
}

function changeQuantity(id, delta) {
    if (!cart[id]) return;

    cart[id] += delta;

    if (cart[id] <= 0) {
        delete cart[id];
    }

    saveCart();
}

function removeItem(id) {
    if (!cart[id]) return;

    delete cart[id];
    saveCart();
}

function calculateTotals() {
    const subtotal = Object.keys(cart).reduce((sum, id) => {
        const product = products.find(item => item.id === Number(id));

        if (!product) return sum;

        return sum + product.price * cart[id];
    }, 0);

    const delivery = subtotal > 0 && subtotal < 500 ? 40 : 0;

    return {
        subtotal,
        delivery,
        total: subtotal + delivery
    };
}

function renderCart() {
    const selectedItems = Object.keys(cart)
        .map(id => {
            const product = products.find(item => item.id === Number(id));

            return product ? { ...product, quantity: cart[id] } : null;
        })
        .filter(Boolean);

    const itemCount = selectedItems.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    cartCount.textContent = itemCount;

    if (selectedItems.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <div style="font-size:45px">🛒</div>
                <h3>Your cart is empty!</h3>
                <p>Add some products to get started.</p>
            </div>
        `;
    } else {
        cartItems.innerHTML = selectedItems.map(item => `
            <div class="cart-item">
                <div class="cart-emoji">${item.image}</div>

                <div class="cart-product-info">
                    <h3>${item.name}</h3>
                    <p>${formatPrice(item.price)}</p>

                    <div class="quantity-controls">
                        <button data-action="decrease" data-id="${item.id}">−</button>
                        <span>${item.quantity}</span>
                        <button data-action="increase" data-id="${item.id}">+</button>
                    </div>
                </div>

                <button class="remove-button" data-action="remove" data-id="${item.id}">
                    Remove
                </button>
            </div>
        `).join("");
    }

    const totals = calculateTotals();

    subtotalElement.textContent = formatPrice(totals.subtotal);
    deliveryElement.textContent = formatPrice(totals.delivery);
    totalElement.textContent = formatPrice(totals.total);
}

function showCheckout() {
    const totals = calculateTotals();

    if (totals.subtotal === 0) {
        alert("Your cart is empty! Please add products first.");
        return;
    }

    const selectedItems = Object.keys(cart)
        .map(id => {
            const product = products.find(item => item.id === Number(id));

            return product ? { ...product, quantity: cart[id] } : null;
        })
        .filter(Boolean);

    const checkoutDetails = document.getElementById("checkout-details");

    checkoutDetails.innerHTML = `
        ${selectedItems.map(item => `
            <div class="checkout-line">
                <span>${item.name} × ${item.quantity}</span>
                <span>${formatPrice(item.price * item.quantity)}</span>
            </div>
        `).join("")}

        <div class="checkout-line">
            <span>Subtotal</span>
            <span>${formatPrice(totals.subtotal)}</span>
        </div>

        <div class="checkout-line">
            <span>Delivery</span>
            <span>${formatPrice(totals.delivery)}</span>
        </div>

        <div class="checkout-line modal-total">
            <span>Grand Total</span>
            <span>${formatPrice(totals.total)}</span>
        </div>
    `;

    checkoutModal.showModal();
}

productList.addEventListener("click", event => {
    const button = event.target.closest(".add-button");

    if (!button) return;

    addToCart(Number(button.dataset.id));
});

cartItems.addEventListener("click", event => {
    const button = event.target.closest("button");

    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    if (action === "increase") {
        changeQuantity(id, 1);
    } else if (action === "decrease") {
        changeQuantity(id, -1);
    } else if (action === "remove") {
        removeItem(id);
    }
});

searchInput.addEventListener("input", renderProducts);
categoryFilter.addEventListener("change", renderProducts);

document.getElementById("checkout-btn").addEventListener("click", showCheckout);

document.getElementById("close-modal").addEventListener("click", () => {
    checkoutModal.close();
});

document.getElementById("done-btn").addEventListener("click", () => {
    if (Object.keys(cart).length === 0) {
        checkoutModal.close();
        return;
    }

    cart = {};
    saveCart();
    checkoutModal.close();

    alert("Order placed successfully! Thank you for shopping with ShopEase.");
});

checkoutModal.addEventListener("click", event => {
    if (event.target === checkoutModal) {
        checkoutModal.close();
    }
});

renderProducts();
renderCart();