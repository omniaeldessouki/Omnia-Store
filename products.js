// Hide current category from category navigation
(function() {
    const urlParams = new URLSearchParams(window.location.search);
    const currentCategory = urlParams.get('category');
    
    if (currentCategory) {
        // Map category names (handle plural/singular differences)
        const categoryMap = {
            'T-Shirt': 'T-Shirt',
            'T-Shirts': 'T-Shirt',
            'Shirt': 'Shirt',
            'Shirts': 'Shirt',
            'Jackets': 'Jackets',
            'Jacket': 'Jackets',
            'Trousers': 'Trousers',
            'Trouser': 'Trousers',
            'Dress': 'Dress',
            'Dresses': 'Dress',
            'Bags': 'Bags',
            'Bag': 'Bags',
            'Shoes': 'Shoes',
            'Shoe': 'Shoes',
            'Heels': 'Heels',
            'Heel': 'Heels'
        };
        
        const categoryToHide = categoryMap[currentCategory] || currentCategory;
        
        // Find and hide the matching category card
        const categoryCards = document.querySelectorAll('.category-card[data-category]');
        categoryCards.forEach(card => {
            const cardCategory = card.getAttribute('data-category');
            if (cardCategory === categoryToHide) {
                card.style.display = 'none';
            }
        });
    }
})();

// Global variable to store all products for cart functionality
window.allProductsList = [];

// Function to load products from JSON file
async function loadProducts() {
    try {
        // Fetch products data from JSON file
        const response = await fetch('./products.json');
        if (!response.ok) {
            throw new Error('Failed to load products data');
        }
        const productsData = await response.json();

        // Get category from URL parameter
        const urlParams = new URLSearchParams(window.location.search);
        const category = urlParams.get('category') || 'Bags';
        
        console.log('Category from URL:', category);
        console.log('Available categories:', Object.keys(productsData));

        // Update page title and category section title
        document.title = category + ' - Omnia Store';
        const productsCategoryTitle = document.getElementById('productsCategoryTitle');
        if (productsCategoryTitle) {
            productsCategoryTitle.textContent = category;
        }

        // Flatten all products into a single array for cart functionality
        window.allProductsList = [];
        Object.keys(productsData).forEach(cat => {
            productsData[cat].forEach(product => {
                // Convert price from string "$150" to number 150
                const priceNum = parseFloat(product.price.replace('$', ''));
                window.allProductsList.push({
                    id: product.id,
                    name: product.name,
                    price: priceNum,
                    image: product.image
                });
            });
        });

        // Display products for the selected category
        const listProducts = document.getElementById('listProducts');
        if (!listProducts) {
            console.error('listProducts element not found');
            return;
        }

        const products = productsData[category] || productsData['Bags'];
        console.log('Products to display:', products);
        
        if (!products || products.length === 0) {
            listProducts.innerHTML = '<p>No products found for this category.</p>';
            return;
        }

        // Clear existing content
        listProducts.innerHTML = '';

        products.forEach(product => {
            const item = document.createElement('div');
            item.className = 'item';
            item.dataset.id = product.id || ''; // Use dataset.id for cart functionality
            item.innerHTML = `
                <img src="${product.image}" alt="${product.name}"/>
                <h2>${product.name}</h2>
                <div class="price">${product.price}</div>
                <button class="addCart">Add Cart</button>
            `;
            listProducts.appendChild(item);
        });
        
        // Ensure cart functionality is initialized after products are loaded
        if (window.initApp) {
            window.initApp();
        }
        
        // Also ensure cart is displayed after products are loaded
        // Wait a bit to ensure initApp has run and products are available
        setTimeout(() => {
            if (window.ensureCartDisplayed) {
                window.ensureCartDisplayed();
            } else if (window.addCartToTHML) {
                window.addCartToTHML();
            }
        }, 300);
    } catch (error) {
        console.error('Error loading products:', error);
        const listProducts = document.getElementById('listProducts');
        if (listProducts) {
            listProducts.innerHTML = '<p>Error loading products. Please try again later.</p>';
        }
    }
}

// Run when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadProducts);
} else {
    loadProducts();
}

// Category Navigation Arrows for Products Page
const categoryNavLeftProducts = document.getElementById("categoryNavLeftProducts");
const categoryNavRightProducts = document.getElementById("categoryNavRightProducts");
const categoryCardsContainer = document.getElementById("categoryCardsContainer");

if (categoryNavLeftProducts && categoryNavRightProducts && categoryCardsContainer) {
    const scrollAmount = 300;

    categoryNavLeftProducts.addEventListener("click", () => {
        categoryCardsContainer.scrollBy({
            left: -scrollAmount,
            behavior: "smooth",
        });
    });

    categoryNavRightProducts.addEventListener("click", () => {
        categoryCardsContainer.scrollBy({
            left: scrollAmount,
            behavior: "smooth",
        });
    });

    // Show/hide arrows based on scroll position
    const updateArrowVisibility = () => {
        const { scrollLeft, scrollWidth, clientWidth } = categoryCardsContainer;

        if (scrollLeft <= 0) {
            categoryNavLeftProducts.style.opacity = "0.3";
            categoryNavLeftProducts.style.pointerEvents = "none";
        } else {
            categoryNavLeftProducts.style.opacity = "1";
            categoryNavLeftProducts.style.pointerEvents = "auto";
        }

        if (scrollLeft >= scrollWidth - clientWidth - 10) {
            categoryNavRightProducts.style.opacity = "0.3";
            categoryNavRightProducts.style.pointerEvents = "none";
        } else {
            categoryNavRightProducts.style.opacity = "1";
            categoryNavRightProducts.style.pointerEvents = "auto";
        }
    };

    categoryCardsContainer.addEventListener("scroll", updateArrowVisibility);
    updateArrowVisibility();
}

