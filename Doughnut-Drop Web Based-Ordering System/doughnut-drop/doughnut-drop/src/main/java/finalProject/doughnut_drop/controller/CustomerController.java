package finalProject.doughnut_drop.controller;

import finalProject.doughnut_drop.entity.*;
import finalProject.doughnut_drop.service.CustomerOrderService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/customer")
@CrossOrigin(origins = "*")
public class CustomerController {

    private final CustomerOrderService customerService;

    public CustomerController(CustomerOrderService customerService) {
        this.customerService = customerService;
    }

    // HOME / MENU
    @GetMapping("/products")
    public List<Product> getProducts() {
        return customerService.getAllProducts();
    }

    // PRODUCT DETAILS
    @GetMapping("/products/{id}")
    public Product getProductDetails(@PathVariable Long id) {
        return customerService.getProductDetails(id);
    }

    // ADD TO CART
    @PostMapping("/{customerId}/cart/add")
    public CartItem addToCart(
            @PathVariable Long customerId,
            @RequestBody Map<String, Object> request) {

        if (request == null || request.get("productId") == null || request.get("quantity") == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "productId and quantity are required");
        }

        long productId;
        int quantity;
        try {
            productId = Long.parseLong(request.get("productId").toString());
            quantity = Integer.parseInt(request.get("quantity").toString());
        } catch (NumberFormatException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "productId and quantity must be valid numbers");
        }

        return customerService.addToCart(customerId, productId, quantity);
    }

    // VIEW CART
    @GetMapping("/{customerId}/cart")
    public List<CartItem> getCart(@PathVariable Long customerId) {
        return customerService.getCart(customerId);
    }

    // UPDATE CART
    @PutMapping("/{customerId}/cart/{cartItemId}")
    public CartItem updateCart(
            @PathVariable Long customerId,
            @PathVariable Long cartItemId,
            @RequestBody Map<String, Object> request) {

        if (request == null || request.get("quantity") == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "quantity is required");
        }

        int quantity;
        try {
            quantity = Integer.parseInt(request.get("quantity").toString());
        } catch (NumberFormatException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "quantity must be a valid number");
        }

        return customerService.updateCart(customerId, cartItemId, quantity);
    }

    // REMOVE CART ITEM
    @DeleteMapping("/{customerId}/cart/{cartItemId}")
    public String removeFromCart(
            @PathVariable Long customerId,
            @PathVariable Long cartItemId) {

        customerService.removeFromCart(customerId, cartItemId);
        return "Item removed from cart successfully";
    }

    // COMPUTE TOTAL
    @GetMapping("/{customerId}/cart/total")
    public double calculateTotal(@PathVariable Long customerId) {
        return customerService.calculateTotal(customerId);
    }

    // CHECKOUT
    @PostMapping("/{customerId}/checkout")
    public customerOrder checkout(
            @PathVariable Long customerId,
            @RequestBody Map<String, Object> request) {

        if (request == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Checkout details are required");
        }

        String customerName = request.get("customerName") != null
                ? request.get("customerName").toString().trim()
                : "";
        String deliveryAddress = request.get("deliveryAddress") != null
                ? request.get("deliveryAddress").toString().trim()
                : "";

        if (customerName.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Customer name is required");
        }

        Object rawMobile = request.get("mobileNumber") != null
                ? request.get("mobileNumber")
                : request.get("contactNumber");
        String mobileNumber = rawMobile != null ? rawMobile.toString().trim() : null;

        String fulfillmentType = request.get("fulfillmentType") != null
                ? request.get("fulfillmentType").toString().trim()
                : "DELIVERY";
        String paymentMethod = request.get("paymentMethod") != null
                ? request.get("paymentMethod").toString().trim()
                : "CASH";

        if ("DELIVERY".equalsIgnoreCase(fulfillmentType) && deliveryAddress.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Delivery address is required for delivery orders");
        }

        return customerService.checkout(
                customerId,
                customerName,
                deliveryAddress,
                mobileNumber,
                fulfillmentType,
                paymentMethod);
    }

    // ORDER HISTORY
    @GetMapping("/{customerId}/orders")
    public List<customerOrder> getOrderHistory(@PathVariable Long customerId) {
        return customerService.getOrderHistory(customerId);
    }
}