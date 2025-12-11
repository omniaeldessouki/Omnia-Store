let iconCart = document.querySelector(".icon-cart");
let closeCart = document.querySelector(".close");
let body = document.querySelector("body");
let listProductHTML = document.querySelector(".listProducts");
let listCartHTML = document.querySelector(".listCart");
let iconCartSpan = document.querySelector(".icon-cart span");

let listProducts = [];
let carts = [];

// Load cart from localStorage
const loadCartFromStorage = () => {
  const savedCart = localStorage.getItem("shoppingCart");
  if (savedCart) {
    try {
      carts = JSON.parse(savedCart);
      console.log("Loaded cart from storage:", carts);
    } catch (e) {
      console.error("Error loading cart from storage:", e);
      carts = [];
    }
  }
};

// Save cart to localStorage
const saveCartToStorage = () => {
  try {
    localStorage.setItem("shoppingCart", JSON.stringify(carts));
    console.log("Saved cart to storage:", carts);
  } catch (e) {
    console.error("Error saving cart to storage:", e);
  }
};

iconCart.addEventListener("click", () => {
  body.classList.toggle("showCart");
});

closeCart.addEventListener("click", () => {
  body.classList.toggle("showCart");
});

// Close cart when clicking outside of it
const cartTab = document.querySelector(".cartTab");
if (cartTab) {
  // Prevent clicks inside the cart from closing it
  cartTab.addEventListener("click", (e) => {
    e.stopPropagation();
  });

  // Close cart when clicking outside
  document.addEventListener("click", (e) => {
    // Check if cart is open
    if (body.classList.contains("showCart")) {
      // Check if click is outside the cart and not on Add Cart button
      const isAddCartButton =
        e.target.classList.contains("addCart") ||
        e.target.closest(".addCart") ||
        e.target.classList.contains("new-arrival-btn") ||
        e.target.closest(".new-arrival-btn");
      if (
        !cartTab.contains(e.target) &&
        !iconCart.contains(e.target) &&
        !isAddCartButton
      ) {
        body.classList.remove("showCart");
      }
    }
  });
}

const addDataToHtml = () => {
  listProductHTML.innerHTML = ``;
  if (listProducts.length > 0) {
    listProducts.forEach((product) => {
      let newProduct = document.createElement("div");
      newProduct.classList.add("item");
      newProduct.dataset.id = product.id;
      newProduct.innerHTML = `
                <img src=${product.image} alt=""/>
                <h2>${product.name}</h2>
                <div class="price">$${product.price}</div>
                <button class="addCart">Add Card</button>
      `;
      listProductHTML.appendChild(newProduct);
    });
  }
};

// Add event listener for Add Cart buttons (using event delegation)
if (listProductHTML) {
  listProductHTML.addEventListener("click", (event) => {
    let positionClick = event.target;
    if (positionClick.classList.contains("addCart")) {
      event.stopPropagation(); // Prevent event from bubbling up
      let product_id = positionClick.parentElement.dataset.id;
      if (product_id) {
        addToCart(product_id);
      }
    }
  });
}

const addToCart = (product_id) => {
  let positionProductInCart = carts.findIndex(
    (value) => value.product_id == product_id
  );
  if (carts.length <= 0) {
    carts = [
      {
        product_id: product_id,
        quantity: 1,
      },
    ];
  } else if (positionProductInCart < 0) {
    carts.push({
      product_id: product_id,
      quantity: 1,
    });
  } else {
    carts[positionProductInCart].quantity =
      carts[positionProductInCart].quantity + 1;
  }
  console.log(carts);
  saveCartToStorage(); // Save to localStorage
  addCartToTHML();
};

const addCartToTHML = () => {
  listCartHTML.innerHTML = ``;
  let totalQuantity = 0; // number of icon
  if (carts.length > 0) {
    carts.forEach((cart) => {
      totalQuantity += cart.quantity; // Fix: use += instead of =
      let newCart = document.createElement("div");
      newCart.classList.add("item");
      // Use window.allProductsList if available, otherwise use listProducts
      const productsList =
        window.allProductsList && window.allProductsList.length > 0
          ? window.allProductsList
          : listProducts;
      let positionProduct = productsList.findIndex(
        (value) => value.id == cart.product_id
      );
      if (positionProduct >= 0) {
        let info = productsList[positionProduct];
        newCart.innerHTML = `
          <div class="img">
          <img src="${info.image}" alt=""/>
          </div>
          <div class="name">${info.name}</div>
          <div class="totalPrice">$${info.price * cart.quantity}</div>
          <div class="quantity">
              <span class="plus" data-id="${cart.product_id}">+</span>
              <span>${cart.quantity}</span>
              <span class="minus" data-id="${cart.product_id}">-</span>
           </div>
          `;
        listCartHTML.appendChild(newCart);
      }
    });
  }
  if (iconCartSpan) {
    iconCartSpan.innerText = totalQuantity; // number of icon
  }

  // Add event listeners for plus/minus buttons
  const plusButtons = listCartHTML.querySelectorAll(".plus");
  const minusButtons = listCartHTML.querySelectorAll(".minus");

  plusButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const productId = btn.dataset.id;
      const cartItem = carts.find((c) => c.product_id == productId);
      if (cartItem) {
        cartItem.quantity += 1;
        saveCartToStorage(); // Save to localStorage
        addCartToTHML();
      }
    });
  });

  minusButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const productId = btn.dataset.id;
      const cartItemIndex = carts.findIndex((c) => c.product_id == productId);
      if (cartItemIndex >= 0) {
        if (carts[cartItemIndex].quantity > 1) {
          carts[cartItemIndex].quantity -= 1;
        } else {
          carts.splice(cartItemIndex, 1);
        }
        saveCartToStorage(); // Save to localStorage
        addCartToTHML();
      }
    });
  });
};

const initApp = () => {
  // Load cart from localStorage first
  loadCartFromStorage();

  // Update cart badge count immediately if cart has items
  if (iconCartSpan && carts.length > 0) {
    let totalQuantity = 0;
    carts.forEach((cart) => {
      totalQuantity += cart.quantity;
    });
    iconCartSpan.innerText = totalQuantity;
  }

  // If products are already loaded from products.html, use them
  // Otherwise, try to fetch from JSON (for index.html compatibility)
  if (window.allProductsList && window.allProductsList.length > 0) {
    listProducts = window.allProductsList;
    console.log("Using products from products.html:", listProducts);
    // Display cart after products are loaded
    addCartToTHML();
  } else {
    //get data from json (for index.html)
    fetch("products.json")
      .then((Response) => Response.json())
      .then((data) => {
        // Flatten the data structure
        listProducts = [];
        Object.keys(data).forEach((cat) => {
          data[cat].forEach((product) => {
            const priceNum = parseFloat(product.price.replace("$", ""));
            listProducts.push({
              id: product.id,
              name: product.name,
              price: priceNum,
              image: product.image,
            });
          });
        });
        console.log("Loaded products from JSON:", listProducts);
        addDataToHtml();
        // Display cart after products are loaded
        addCartToTHML();
      })
      .catch((error) => {
        console.log("No products.json found or error loading:", error);
      });
  }
};

// Function to ensure cart is displayed after products are loaded
const ensureCartDisplayed = () => {
  // Try to display cart, retry if products aren't loaded yet
  const productsList =
    window.allProductsList && window.allProductsList.length > 0
      ? window.allProductsList
      : listProducts;

  if (productsList.length > 0 && carts.length > 0) {
    addCartToTHML();
  } else if (carts.length > 0) {
    // Products not loaded yet, try again after a short delay
    setTimeout(() => {
      ensureCartDisplayed();
    }, 100);
  }
};

// Make initApp and addCartToTHML available globally
window.initApp = initApp;
window.addCartToTHML = addCartToTHML;
window.ensureCartDisplayed = ensureCartDisplayed;

// Load cart from storage immediately on page load
loadCartFromStorage();

// Update cart badge count immediately on page load
if (iconCartSpan && carts.length > 0) {
  let totalQuantity = 0;
  carts.forEach((cart) => {
    totalQuantity += cart.quantity;
  });
  iconCartSpan.innerText = totalQuantity;
}

// Wait a bit for products.html to load products first
setTimeout(() => {
  initApp();
  // Also try to display cart after init
  setTimeout(() => {
    ensureCartDisplayed();
  }, 300);
}, 100);

// Refresh cart when page becomes visible (when navigating back)
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    // Page is now visible, reload cart from storage and display it
    loadCartFromStorage();
    setTimeout(() => {
      ensureCartDisplayed();
    }, 100);
  }
});

// Also refresh cart when page is focused (alternative to visibility change)
window.addEventListener("focus", () => {
  loadCartFromStorage();
  setTimeout(() => {
    ensureCartDisplayed();
  }, 100);
});

// Checkout Form Functionality
const checkoutModal = document.getElementById("checkoutModal");
const checkoutForm = document.getElementById("checkoutForm");
const closeCheckoutBtn = document.getElementById("closeCheckout");
const cancelCheckoutBtn = document.getElementById("cancelCheckout");
const checkOutBtn = document.querySelector(".checkOut");

// Open checkout form
const openCheckoutForm = () => {
  if (checkoutModal) {
    checkoutModal.classList.add("show");
    body.style.overflow = "hidden"; // Prevent background scrolling
  }
};

// Close checkout form
const closeCheckoutForm = () => {
  if (checkoutModal) {
    checkoutModal.classList.remove("show");
    body.style.overflow = ""; // Restore scrolling
    checkoutForm.reset(); // Reset form
  }
};

// Show empty cart notification
const showEmptyCartNotification = () => {
  const emptyCartNotification = document.getElementById(
    "emptyCartNotification"
  );
  if (emptyCartNotification) {
    emptyCartNotification.classList.add("show");
    // Hide notification after 3 seconds
    setTimeout(() => {
      emptyCartNotification.classList.remove("show");
    }, 3000);
  }
};

// Show email preview modal
const showEmailPreview = (emailHTML) => {
  // Create or get email preview modal
  let emailPreviewModal = document.getElementById("emailPreviewModal");
  if (!emailPreviewModal) {
    emailPreviewModal = document.createElement("div");
    emailPreviewModal.id = "emailPreviewModal";
    emailPreviewModal.className = "email-preview-modal";
    emailPreviewModal.innerHTML = `
      <div class="email-preview-container">
        <div class="email-preview-header">
          <h2>Order Email Preview</h2>
          <button class="close-email-preview" id="closeEmailPreview">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="email-preview-content" id="emailPreviewContent"></div>
        <div class="email-preview-actions">
          <button class="close-preview-btn" id="closePreviewBtn">Close</button>
        </div>
      </div>
    `;
    document.body.appendChild(emailPreviewModal);

    // Add event listeners
    document
      .getElementById("closeEmailPreview")
      .addEventListener("click", () => {
        emailPreviewModal.classList.remove("show");
        body.style.overflow = "";
      });
    document.getElementById("closePreviewBtn").addEventListener("click", () => {
      emailPreviewModal.classList.remove("show");
      body.style.overflow = "";
    });
    emailPreviewModal.addEventListener("click", (e) => {
      if (e.target === emailPreviewModal) {
        emailPreviewModal.classList.remove("show");
        body.style.overflow = "";
      }
    });
  }

  // Set email content
  document.getElementById("emailPreviewContent").innerHTML = emailHTML;

  // Show modal
  emailPreviewModal.classList.add("show");
  body.style.overflow = "hidden";
};

// Event listeners for checkout button
if (checkOutBtn) {
  checkOutBtn.addEventListener("click", (e) => {
    e.preventDefault();
    if (carts.length === 0) {
      showEmptyCartNotification();
      return;
    }
    openCheckoutForm();
  });
}

// Close form buttons
if (closeCheckoutBtn) {
  closeCheckoutBtn.addEventListener("click", closeCheckoutForm);
}

if (cancelCheckoutBtn) {
  cancelCheckoutBtn.addEventListener("click", closeCheckoutForm);
}

// Close form when clicking outside
if (checkoutModal) {
  checkoutModal.addEventListener("click", (e) => {
    if (e.target === checkoutModal) {
      closeCheckoutForm();
    }
  });
}

// Handle form submission - use both form submit and button click
const handleCheckoutSubmit = (e) => {
  if (e) {
    e.preventDefault();
    e.stopPropagation();
  }
  console.log("Form submitted");

  // Check if cart is empty
  if (carts.length === 0) {
    alert("Your cart is empty! Please add items before checkout.");
    return;
  }

  console.log("Cart has items, processing order...");

  const nameInput = document.getElementById("customerName");
  const phoneInput = document.getElementById("customerPhone");
  const emailInput = document.getElementById("customerEmail");
  const notesInput = document.getElementById("customerNotes");

  if (!nameInput || !phoneInput || !emailInput) {
    console.error("Form inputs not found!");
    alert("Form error: Please refresh the page and try again.");
    return;
  }

  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();
  const email = emailInput.value.trim();
  const notes = notesInput ? notesInput.value.trim() : "";

  // Validate required fields
  if (!name || !phone || !email) {
    alert("Please fill in all required fields (Name, Phone, Email).");
    return;
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    alert("Please enter a valid email address.");
    return;
  }

  // Get cart items details
  const productsList =
    window.allProductsList && window.allProductsList.length > 0
      ? window.allProductsList
      : listProducts;

  if (!productsList || productsList.length === 0) {
    alert(
      "Product information is loading. Please wait a moment and try again."
    );
    return;
  }

  let cartItemsHTML = "";
  let cartItemsText = "";
  let totalAmount = 0;

  carts.forEach((cart) => {
    const product = productsList.find((p) => p.id == cart.product_id);
    if (product) {
      const itemTotal = product.price * cart.quantity;
      totalAmount += itemTotal;
      cartItemsHTML += `
          <tr style="border-bottom: 1px solid #eee;">
            <td style="padding: 12px; text-align: left; color: #353432;">${
              product.name
            }</td>
            <td style="padding: 12px; text-align: center; color: #353432;">${
              cart.quantity
            }</td>
            <td style="padding: 12px; text-align: right; color: #353432; font-weight: 600;">$${itemTotal.toFixed(
              2
            )}</td>
          </tr>
        `;
      cartItemsText += `${product.name} (Qty: ${
        cart.quantity
      }) - $${itemTotal.toFixed(2)}\n`;
    }
  });

  // Create order date and number (used for both HTML and plain text)
  const orderDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  const orderNumber = `#${Date.now().toString().slice(-8)}`;

  // Create styled HTML email content
  const emailHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="font-family: 'Poppins', 'Segoe UI', Arial, sans-serif; margin: 0; padding: 0; background-color: #f5f5f5; line-height: 1.6;">
        <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #f5f5f5; padding: 20px 0;">
          <tr>
            <td align="center" style="padding: 20px 0;">
              <table role="presentation" style="max-width: 600px; width: 100%; border-collapse: collapse; background-color: #ffffff; box-shadow: 0 2px 8px rgba(0,0,0,0.1); border-radius: 8px; overflow: hidden;">
                
                <!-- Header -->
                <tr>
                  <td style="background: linear-gradient(135deg, #353432 0%, #2a2827 100%); padding: 40px 30px; text-align: center;">
                    <h1 style="color: #E8BC0E; margin: 0; font-size: 32px; font-weight: 700; letter-spacing: 1px;">OMNIA STORE</h1>
                    <p style="color: #eee; margin: 12px 0 0 0; font-size: 16px; font-weight: 300; letter-spacing: 0.5px;">Order Confirmation Receipt</p>
                  </td>
                </tr>
                
                <!-- Order Info Banner -->
                <tr>
                  <td style="background-color: #f8f8f8; padding: 20px 30px; border-bottom: 3px solid #E8BC0E;">
                    <table role="presentation" style="width: 100%; border-collapse: collapse;">
                      <tr>
                        <td style="padding: 0;">
                          <p style="margin: 0; color: #666; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px;">Order Date</p>
                          <p style="margin: 5px 0 0 0; color: #353432; font-size: 15px; font-weight: 600;">${orderDate}</p>
                        </td>
                        <td align="right" style="padding: 0;">
                          <p style="margin: 0; color: #666; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px;">Order Number</p>
                          <p style="margin: 5px 0 0 0; color: #353432; font-size: 15px; font-weight: 600;">${orderNumber}</p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
                
                <!-- Content -->
                <tr>
                  <td style="padding: 30px;">
                    
                    <!-- Customer Information -->
                    <div style="margin-bottom: 30px;">
                      <h2 style="color: #353432; margin: 0 0 20px 0; font-size: 20px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid #E8BC0E; padding-bottom: 10px;">Customer Information</h2>
                      <table role="presentation" style="width: 100%; border-collapse: collapse;">
                        <tr>
                          <td style="padding: 10px 0; color: #666; width: 120px; font-size: 14px;">Full Name:</td>
                          <td style="padding: 10px 0; color: #353432; font-weight: 500; font-size: 14px;">${name}</td>
                        </tr>
                        <tr>
                          <td style="padding: 10px 0; color: #666; font-size: 14px;">Phone Number:</td>
                          <td style="padding: 10px 0; color: #353432; font-weight: 500; font-size: 14px;">${phone}</td>
                        </tr>
                        <tr>
                          <td style="padding: 10px 0; color: #666; font-size: 14px;">Email Address:</td>
                          <td style="padding: 10px 0; color: #353432; font-weight: 500; font-size: 14px;">${email}</td>
                        </tr>
                      </table>
                    </div>
                    
                    <!-- Order Items -->
                    <div style="margin-bottom: 30px;">
                      <h2 style="color: #353432; margin: 0 0 20px 0; font-size: 20px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid #E8BC0E; padding-bottom: 10px;">Order Summary</h2>
                      <table role="presentation" style="width: 100%; border-collapse: collapse; border: 1px solid #e0e0e0; border-radius: 4px; overflow: hidden;">
                        <thead>
                          <tr style="background: linear-gradient(135deg, #f8f8f8 0%, #f0f0f0 100%);">
                            <th style="padding: 15px; text-align: left; color: #353432; font-weight: 600; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid #E8BC0E;">Item</th>
                            <th style="padding: 15px; text-align: center; color: #353432; font-weight: 600; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid #E8BC0E;">Qty</th>
                            <th style="padding: 15px; text-align: right; color: #353432; font-weight: 600; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid #E8BC0E;">Price</th>
                          </tr>
                        </thead>
                        <tbody>
                          ${cartItemsHTML}
                        </tbody>
                      </table>
                    </div>
                    
                    <!-- Total Amount -->
                    <div style="background: linear-gradient(135deg, #f8f8f8 0%, #f0f0f0 100%); padding: 25px; border-radius: 8px; margin-bottom: 30px; border: 2px solid #E8BC0E;">
                      <table role="presentation" style="width: 100%; border-collapse: collapse;">
                        <tr>
                          <td style="padding: 8px 0; text-align: left; color: #666; font-size: 15px;">Subtotal:</td>
                          <td style="padding: 8px 0; text-align: right; color: #353432; font-size: 15px; font-weight: 500; width: 120px;">$${totalAmount.toFixed(
                            2
                          )}</td>
                        </tr>
                        <tr>
                          <td colspan="2" style="padding: 10px 0; border-top: 2px solid #ddd;"></td>
                        </tr>
                        <tr>
                          <td style="padding: 8px 0; text-align: left; color: #353432; font-size: 18px; font-weight: 700;">Total Amount:</td>
                          <td style="padding: 8px 0; text-align: right; color: #E8BC0E; font-size: 24px; font-weight: 700; width: 120px;">$${totalAmount.toFixed(
                            2
                          )}</td>
                        </tr>
                      </table>
                    </div>
                    
                    <!-- Comments -->
                    ${
                      notes
                        ? `
                    <div style="margin-bottom: 30px;">
                      <h2 style="color: #353432; margin: 0 0 15px 0; font-size: 20px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 2px solid #E8BC0E; padding-bottom: 10px;">Additional Notes</h2>
                      <div style="background-color: #f8f8f8; padding: 20px; border-radius: 8px; border-left: 4px solid #E8BC0E;">
                        <p style="margin: 0; color: #353432; line-height: 1.8; font-size: 14px;">${notes}</p>
                      </div>
                    </div>
                    `
                        : ""
                    }
                    
                  </td>
                </tr>
                
                <!-- Footer -->
                <tr>
                  <td style="background: linear-gradient(135deg, #353432 0%, #2a2827 100%); padding: 30px; text-align: center;">
                    <p style="color: #eee; margin: 0 0 10px 0; font-size: 16px; font-weight: 500;">Thank you for choosing Omnia Store!</p>
                    <p style="color: #E8BC0E; margin: 0 0 15px 0; font-size: 14px; font-weight: 600;">We appreciate your business and look forward to serving you again.</p>
                    <p style="color: #aaa; margin: 20px 0 0 0; font-size: 12px;">Omnia Store Team</p>
                  </td>
                </tr>
                
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

  try {
    // Show styled email preview in modal
    showEmailPreview(emailHTML);

    // Clear cart after successful order
    carts = [];
    saveCartToStorage();
    addCartToTHML();

    // Close form
    closeCheckoutForm();

    // Close cart
    if (body) {
      body.classList.remove("showCart");
    }
  } catch (error) {
    console.error("Error processing order:", error);
    alert("An error occurred while processing your order. Please try again.");
  }
};

// Attach event listeners
if (checkoutForm) {
  checkoutForm.addEventListener("submit", handleCheckoutSubmit);
}

// Also attach to submit button directly as fallback
const submitBtn = document.querySelector(".submit-btn");
if (submitBtn) {
  submitBtn.addEventListener("click", handleCheckoutSubmit);
}

// Banner CTA Button Functionality
const bannerCtaBtn = document.querySelector(".banner-cta-btn");

if (bannerCtaBtn) {
  bannerCtaBtn.addEventListener("click", () => {
    // Scroll to products section
    const productsSection = document.querySelector(".services-masonry-grid");
    if (productsSection) {
      productsSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
}

// Load New Arrivals on Homepage
const loadNewArrivals = async () => {
  try {
    const response = await fetch("./products.json");
    const data = await response.json();

    const newArrivalsContainer = document.getElementById(
      "newArrivalsContainer"
    );
    if (!newArrivalsContainer) return;

    // Get first product from each category
    const newArrivals = [];
    const categories = [
      "Bags",
      "Dress",
      "Trousers",
      "T-Shirt",
      "Jackets",
      "Shoes",
      "Heels",
      "Shirt",
    ];

    categories.forEach((category) => {
      if (data[category] && data[category].length > 0) {
        const product = { ...data[category][0], category: category };
        newArrivals.push(product);
      }
    });

    // Limit to 8 products
    const displayProducts = newArrivals.slice(0, 8);

    newArrivalsContainer.innerHTML = displayProducts
      .map((product) => {
        const priceNum = parseFloat(product.price.replace("$", ""));
        return `
        <div class="new-arrival-card" data-product-id="${product.id}" data-category="${product.category}">
          <div class="new-arrival-image-wrapper">
            <img src="${product.image}" alt="${product.name}" class="new-arrival-image" />
            <div class="new-arrival-overlay">
              <button class="new-arrival-btn" onclick="addToCartFromNewArrivals('${product.id}', '${product.category}')">
                <i class="fas fa-shopping-cart"></i> Add to Cart
              </button>
            </div>
            <span class="new-badge">New</span>
          </div>
          <div class="new-arrival-info">
            <h3 class="new-arrival-name">${product.name}</h3>
            <p class="new-arrival-price">${product.price}</p>
          </div>
        </div>
      `;
      })
      .join("");
  } catch (error) {
    console.error("Error loading new arrivals:", error);
  }
};

// Add to cart from New Arrivals
window.addToCartFromNewArrivals = function (productId, category) {
  // Find the product in the data
  fetch("./products.json")
    .then((response) => response.json())
    .then((data) => {
      const categoryProducts = data[category] || [];
      const product = categoryProducts.find((p) => p.id === productId);

      if (product) {
        const priceNum = parseFloat(product.price.replace("$", ""));
        addToCart(productId, product.name, priceNum, product.image);
      }
    })
    .catch((error) => {
      console.error("Error adding to cart:", error);
    });
};

// Load new arrivals when page loads
if (document.querySelector("#newArrivalsContainer")) {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadNewArrivals);
  } else {
    loadNewArrivals();
  }
}
