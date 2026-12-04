document.addEventListener("DOMContentLoaded", function () {
    console.log("Doughnut Drop Admin Dashboard loaded!");

    const PRODUCTS_STORAGE_KEY = "dd_products_v1";
    const FLAVORS_STORAGE_KEY = "dd_flavors_v1";
    const API_BASE = "/api/doughnuts";

    const navLinks = document.querySelectorAll(".sidebar a");
    navLinks.forEach(link => {
        link.addEventListener("click", () => {
            navLinks.forEach(item => item.classList.remove("active"));
            link.classList.add("active");
        });
    });

    const addProductBtn = document.getElementById("addProductBtn");
    const productModal = document.getElementById("productModal");
    const cancelBtn = document.getElementById("cancelBtn");
    const productForm = document.getElementById("productForm");
    const modalTitle = document.getElementById("modalTitle");
    const productTable = document.getElementById("adminProductTable");
    const productStock = document.getElementById("productStock");
    const productImage = document.getElementById("productImage");
    const imagePreview = document.getElementById("imagePreview");
    const productSearch = document.getElementById("productSearch");
    const categoryFilter = document.getElementById("categoryFilter");

    const flavorName = document.getElementById("flavorName");
    const addFlavorBtn = document.getElementById("addFlavorBtn");
    const flavorTable = document.getElementById("adminFlavorTable");

    let editingProductId = null;
    let products = loadProducts();
    let flavors = loadFlavors();

    function getDefaultProducts() {
        return [
            {
                id: "P1",
                name: "Classic Assorted Box",
                category: "Classic Boxes",
                price: 125.00,
                stock: 20,
                status: "In Stock",
                image: ""
            }
        ];
    }

    function loadProducts() {
        try {
            const raw = localStorage.getItem(PRODUCTS_STORAGE_KEY);
            if (raw === null) {
                const defaults = getDefaultProducts();
                localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(defaults));
                return defaults;
            }
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
        } catch (err) {
            return getDefaultProducts();
        }
    }

    function saveProducts() {
        localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
    }

    function loadFlavors() {
        try {
            const raw = localStorage.getItem(FLAVORS_STORAGE_KEY);
            if (raw === null) {
                const defaults = ["Chocolate", "White Chocolate", "Ube", "Strawberry", "Matcha"];
                localStorage.setItem(FLAVORS_STORAGE_KEY, JSON.stringify(defaults));
                return defaults;
            }
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
        } catch (err) {
            return ["Chocolate", "White Chocolate", "Ube", "Strawberry", "Matcha"];
        }
    }

    function saveFlavors() {
        localStorage.setItem(FLAVORS_STORAGE_KEY, JSON.stringify(flavors));
    }

    async function syncBackendCreate(item) {
        try {
            const res = await fetch(API_BASE, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    flavorName: item.name,
                    price: item.price,
                    stockQuantity: item.stock
                })
            });
            if (res.ok) {
                const data = await res.json().catch(() => null);
                if (data && data.id != null) {
                    item.backendId = data.id;
                }
            }
        } catch (err) {
            // Local storage sync still works if offline or DTO differs
        }
    }

    async function syncBackendDelete(item) {
        const targetId = item?.backendId ?? item?.id;
        const numericId = Number(targetId);
        if (!Number.isInteger(numericId) || numericId <= 0) return;
        try {
            await fetch(`${API_BASE}/${numericId}`, { method: "DELETE" });
        } catch (err) {}
    }

    function resetImagePreview() {
        if (!imagePreview) return;
        imagePreview.removeAttribute("src");
        imagePreview.style.display = "none";
    }

    function getUploadedImageDataUrl() {
        if (!imagePreview || imagePreview.style.display === "none") return "";
        const src = imagePreview.getAttribute("src") || "";
        return src.startsWith("data:image/") ? src : "";
    }

    function renderProductsTable() {
        if (!productTable) return;

        if (!products.length) {
            productTable.innerHTML = `
                <tr>
                    <td colspan="8">No products available.</td>
                </tr>
            `;
            return;
        }

        productTable.innerHTML = "";
        products.forEach((item, idx) => {
            const stockNum = Number(item.stock || 0);
            const statusText = stockNum > 0 ? "In Stock" : "Sold Out Today";
            const imgHtml = item.image
                ? `<img src="${item.image}" alt="Product Image" style="width:50px; height:50px; object-fit:cover; border-radius:8px;">`
                : "No image";

            const tr = document.createElement("tr");
            tr.dataset.index = String(idx);
            tr.innerHTML = `
                <td></td>
                <td>${imgHtml}</td>
                <td></td>
                <td></td>
                <td>&#8369;${Number(item.price || 0).toFixed(2)}</td>
                <td>${stockNum}</td>
                <td>${statusText}</td>
                <td>
                    <button type="button" class="edit-product">Edit</button>
                    <button type="button" class="delete-product">Delete</button>
                </td>
            `;
            tr.cells[0].textContent = item.id || `P${idx + 1}`;
            tr.cells[2].textContent = item.name || "";
            tr.cells[3].textContent = item.category || "Classic Boxes";
            productTable.appendChild(tr);
        });

        filterProducts();
    }

    function filterProducts() {
        if (!productTable) return;
        const searchValue = (productSearch?.value || "").trim().toLowerCase();
        const selectedCategory = (categoryFilter?.value || "").trim().toLowerCase();

        productTable.querySelectorAll("tr").forEach(row => {
            if (row.cells.length < 4) return;
            const nameText = (row.cells[2]?.textContent || "").toLowerCase();
            const categoryText = (row.cells[3]?.textContent || "").toLowerCase();

            const matchesSearch = !searchValue || nameText.includes(searchValue) || categoryText.includes(searchValue);
            const matchesCategory = !selectedCategory || categoryText === selectedCategory;

            row.style.display = matchesSearch && matchesCategory ? "" : "none";
        });
    }

    if (addProductBtn && productModal) {
        addProductBtn.addEventListener("click", () => {
            editingProductId = null;
            productForm?.reset();
            resetImagePreview();
            if (modalTitle) modalTitle.textContent = "Add Product";
            const productIdEl = document.getElementById("productId");
            if (productIdEl) productIdEl.value = "";
            productModal.style.display = "flex";
        });
    }

    if (cancelBtn && productModal) {
        cancelBtn.addEventListener("click", () => {
            editingProductId = null;
            productForm?.reset();
            resetImagePreview();
            productModal.style.display = "none";
        });
    }

    if (productImage && imagePreview) {
        productImage.addEventListener("change", function () {
            const file = productImage.files?.[0];
            if (!file) {
                resetImagePreview();
                return;
            }
            const reader = new FileReader();
            reader.onload = () => {
                imagePreview.setAttribute("src", String(reader.result || ""));
                imagePreview.style.display = "block";
            };
            reader.readAsDataURL(file);
        });
    }

    if (productForm && productTable) {
        productForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            const name = (document.getElementById("productName")?.value || "").trim();
            const category = (document.getElementById("productCategory")?.value || "Classic Boxes").trim();
            const price = Number(document.getElementById("productPrice")?.value || 0);
            const stock = Math.max(0, Number(productStock?.value || 0));
            const status = stock > 0 ? "In Stock" : "Sold Out Today";
            const uploadedImg = getUploadedImageDataUrl();

            if (!name) return;

            if (editingProductId !== null) {
                const idx = products.findIndex(p => String(p.id) === String(editingProductId));
                if (idx >= 0) {
                    products[idx] = {
                        ...products[idx],
                        name,
                        category,
                        price,
                        stock,
                        status,
                        image: uploadedImg || products[idx].image || ""
                    };
                }
            } else {
                const nextNum = products.length + 1;
                let id = "P" + nextNum;
                while (products.some(p => p.id === id)) {
                    id = "P" + (Math.floor(Math.random() * 900) + 100);
                }

                const newItem = {
                    id,
                    name,
                    category,
                    price,
                    stock,
                    status,
                    image: uploadedImg
                };
                await syncBackendCreate(newItem);
                products.push(newItem);
            }

            saveProducts();
            renderProductsTable();

            productModal.style.display = "none";
            productForm.reset();
            editingProductId = null;
            resetImagePreview();
        });
    }

    if (productTable) {
        productTable.addEventListener("click", async function (event) {
            const row = event.target.closest("tr");
            if (!row) return;
            const idx = Number(row.dataset.index);
            const item = products[idx];
            if (!item) return;

            if (event.target.classList.contains("edit-product")) {
                editingProductId = item.id;

                const productIdEl = document.getElementById("productId");
                const productNameEl = document.getElementById("productName");
                const productCategoryEl = document.getElementById("productCategory");
                const productPriceEl = document.getElementById("productPrice");

                if (productIdEl) productIdEl.value = item.id;
                if (productNameEl) productNameEl.value = item.name;
                if (productCategoryEl) productCategoryEl.value = item.category;
                if (productPriceEl) productPriceEl.value = Number(item.price || 0);
                if (productStock) productStock.value = Number(item.stock || 0);

                if (item.image && imagePreview) {
                    imagePreview.setAttribute("src", item.image);
                    imagePreview.style.display = "block";
                } else {
                    resetImagePreview();
                }

                if (modalTitle) modalTitle.textContent = "Edit Product";
                if (productModal) productModal.style.display = "flex";
            }

            if (event.target.classList.contains("delete-product")) {
                if (confirm("Are you sure you want to delete this product?")) {
                    const [removedItem] = products.splice(idx, 1);
                    saveProducts();
                    await syncBackendDelete(removedItem);
                    renderProductsTable();
                }
            }
        });
    }

    if (productSearch) {
        productSearch.addEventListener("input", filterProducts);
    }

    if (categoryFilter) {
        categoryFilter.addEventListener("change", filterProducts);
    }

    function displayFlavors() {
        if (!flavorTable) return;
        flavorTable.innerHTML = "";

        if (!flavors.length) {
            flavorTable.innerHTML = `<tr><td colspan="3">No flavors available.</td></tr>`;
            return;
        }

        flavors.forEach((flavor, index) => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${index + 1}</td>
                <td></td>
                <td>
                    <button type="button" class="btn-delete delete-flavor" data-index="${index}">Delete</button>
                </td>
            `;
            row.cells[1].textContent = flavor;
            flavorTable.appendChild(row);
        });
    }

    if (addFlavorBtn && flavorName && flavorTable) {
        addFlavorBtn.addEventListener("click", function () {
            const name = flavorName.value.trim();
            if (!name) {
                alert("Please enter your flavor.");
                return;
            }
            const exists = flavors.some(f => f.toLowerCase() === name.toLowerCase());
            if (exists) {
                alert("That flavor already exists.");
                return;
            }
            flavors.push(name);
            saveFlavors();
            flavorName.value = "";
            displayFlavors();
        });
    }

    if (flavorTable) {
        flavorTable.addEventListener("click", function (event) {
            const deleteBtn = event.target.closest(".delete-flavor, .btn-delete");
            if (!deleteBtn) return;

            const index = Number(deleteBtn.dataset.index);
            if (index >= 0 && confirm("Are you sure you want to remove this flavor?")) {
                flavors.splice(index, 1);
                saveFlavors();
                displayFlavors();
            }
        });
    }

    renderProductsTable();
    displayFlavors();
});