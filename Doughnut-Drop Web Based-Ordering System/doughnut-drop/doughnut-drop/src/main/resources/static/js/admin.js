document.addEventListener("DOMContentLoaded", function () {
    console.log("Doughnut Drop Admin Dashboard loaded!");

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

    let editingRow = null;
    let flavors = [
        "Chocolate",
        "White Chocolate",
        "Ube",
        "Strawberry",
        "Matcha"
    ];

    function resetImagePreview() {
        if (!imagePreview) return;
        imagePreview.src = "";
        imagePreview.style.display = "none";
    }

    function showEmptyMessage() {
        if (productTable && productTable.querySelectorAll("tr").length === 0) {
            productTable.innerHTML = `
                <tr>
                    <td colspan="8">No products available.</td>
                </tr>
            `;
        }
    }

    function filterProducts() {
        if (!productTable) return;
        const searchValue = (productSearch?.value || "").toLowerCase();
        const selectedCategory = (categoryFilter?.value || "").toLowerCase();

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
            editingRow = null;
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
            editingRow = null;
            productForm?.reset();
            resetImagePreview();
            productModal.style.display = "none";
        });
    }

    if (productImage && imagePreview) {
        productImage.addEventListener("change", function () {
            const file = productImage.files?.[0];
            if (file) {
                imagePreview.src = URL.createObjectURL(file);
                imagePreview.style.display = "block";
            } else {
                resetImagePreview();
            }
        });
    }

    if (productForm && productTable) {
        productForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const name = document.getElementById("productName")?.value || "";
            const category = document.getElementById("productCategory")?.value || "";
            const price = Number(document.getElementById("productPrice")?.value || 0);
            const stock = Number(productStock?.value || 0);
            const status = stock > 0 ? "In Stock" : "Out of Stock";
            const imgSrc = imagePreview?.src || "";
            const imgHtml = imgSrc
                ? `<img src="${imgSrc}" alt="Product Image" style="width:50px; height:50px; object-fit:cover; border-radius:8px;">`
                : "No image";

            if (productTable.rows.length === 1 && productTable.rows[0].cells.length === 1) {
                productTable.innerHTML = "";
            }

            const productId = editingRow
                ? editingRow.cells[0].textContent
                : "P" + (productTable.rows.length + 1);

            const rowHtml = `
                <td>${productId}</td>
                <td>${imgHtml}</td>
                <td></td>
                <td></td>
                <td>&#8369;${price.toFixed(2)}</td>
                <td>${stock}</td>
                <td>${status}</td>
                <td>
                    <button type="button" class="edit-product">Edit</button>
                    <button type="button" class="delete-product">Delete</button>
                </td>
            `;

            const targetRow = editingRow || document.createElement("tr");
            targetRow.innerHTML = rowHtml;
            targetRow.cells[2].textContent = name;
            targetRow.cells[3].textContent = category;

            if (!editingRow) {
                productTable.appendChild(targetRow);
            }

            productModal.style.display = "none";
            productForm.reset();
            editingRow = null;
            resetImagePreview();
            filterProducts();
        });
    }

    if (productTable) {
        productTable.addEventListener("click", function (event) {
            if (event.target.classList.contains("edit-product")) {
                editingRow = event.target.closest("tr");
                if (!editingRow) return;

                const productIdEl = document.getElementById("productId");
                const productNameEl = document.getElementById("productName");
                const productCategoryEl = document.getElementById("productCategory");
                const productPriceEl = document.getElementById("productPrice");

                if (productIdEl) productIdEl.value = editingRow.cells[0].textContent;
                if (productNameEl) productNameEl.value = editingRow.cells[2].textContent;
                if (productCategoryEl) productCategoryEl.value = editingRow.cells[3].textContent;
                if (productPriceEl) {
                    productPriceEl.value = parseFloat(
                        (editingRow.cells[4].textContent || "0").replace(/[^\d.]/g, "")
                    ) || 0;
                }
                if (productStock) productStock.value = editingRow.cells[5].textContent;

                const existingImage = editingRow.cells[1]?.querySelector("img");
                if (existingImage && imagePreview) {
                    imagePreview.src = existingImage.src;
                    imagePreview.style.display = "block";
                } else {
                    resetImagePreview();
                }

                if (modalTitle) modalTitle.textContent = "Edit Product";
                if (productModal) productModal.style.display = "flex";
            }

            if (event.target.classList.contains("delete-product")) {
                const row = event.target.closest("tr");
                if (row && confirm("Are you sure you want to delete this product?")) {
                    row.remove();
                    showEmptyMessage();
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
            flavors.push(name);
            flavorName.value = "";
            displayFlavors();
        });
    }

    if (flavorTable) {
        flavorTable.addEventListener("click", function (event) {
            const deleteBtn = event.target.closest(".delete-flavor, .btn-delete");
            if (!deleteBtn) return;

            const row = deleteBtn.closest("tr");
            const index = row ? Array.from(flavorTable.rows).indexOf(row) : Number(deleteBtn.dataset.index);

            if (index >= 0 && confirm("Are you sure you want to remove this flavor?")) {
                flavors.splice(index, 1);
                displayFlavors();
            }
        });

        displayFlavors();
    }
});