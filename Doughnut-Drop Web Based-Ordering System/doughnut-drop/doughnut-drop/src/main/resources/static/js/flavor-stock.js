window.FlavorStock = (() => {
    async function getDatabaseFlavors() {
        const headers =
            typeof DD_API !== "undefined" &&
            typeof DD_API.authHeaders === "function"
                ? DD_API.authHeaders()
                : {};

        const response = await fetch("/api/doughnuts", {
            method: "GET",
            headers
        });

        if (!response.ok) {
            throw new Error("Unable to load flavors from database.");
        }

        return await response.json();
    }

    async function buildOrderItems(selectedFlavors) {
        if (!Array.isArray(selectedFlavors) || selectedFlavors.length === 0) {
            throw new Error("No selected flavors found.");
        }

        const databaseFlavors = await getDatabaseFlavors();

        return selectedFlavors
            .filter(item => Number(item.qty) > 0)
            .map(item => {
                const flavor = databaseFlavors.find(db =>
                    db.flavorName?.trim().toLowerCase() ===
                    String(item.name).trim().toLowerCase()
                );

                if (!flavor) {
                    throw new Error('Flavor not found: ${item.name}');
                }

                const quantity = Number(item.qty);

                if (!Number.isInteger(quantity) || quantity <= 0) {
                    throw new Error('Invalid quantity: ${item.name}');
                }

                if (Number(flavor.stockQuantity) < quantity) {
                    throw new Error('Insufficient stock for ${item.name}. Available: ${flavor.stockQuantity}'
                );
                }

                return {
                    doughnutId: Number(flavor.id),
                    flavorName: flavor.flavorName,
                    quantity: quantity
                };
            });
    }

    return {
        getDatabaseFlavors,
        buildOrderItems
    };
})();