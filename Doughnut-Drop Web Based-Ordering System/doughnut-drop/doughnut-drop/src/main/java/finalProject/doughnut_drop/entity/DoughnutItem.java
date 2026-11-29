package finalProject.doughnut_drop.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "doughnut_items")
public class DoughnutItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String flavorName;

    @Column(nullable = false)
    private String category = "Classic Boxes";

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(nullable = false)
    private Integer stockQuantity = 0;

    public DoughnutItem() {}

    public DoughnutItem(String flavorName, BigDecimal price, Integer stockQuantity) {
        this.flavorName = flavorName;
        this.category = "Classic Boxes";
        this.price = price;
        this.stockQuantity = stockQuantity;
    }

    public DoughnutItem(String flavorName, String category, BigDecimal price, Integer stockQuantity) {
        this.flavorName = flavorName;
        this.category = (category == null || category.isBlank()) ? "Classic Boxes" : category;
        this.price = price;
        this.stockQuantity = stockQuantity;
    }

    @Transient
    public boolean isSoldOutToday() {
        return stockQuantity == null || stockQuantity <= 0;
    }

    public Long getId() { return id; }
    public String getFlavorName() { return flavorName; }
    public void setFlavorName(String flavorName) { this.flavorName = flavorName; }
    public String getCategory() { return category; }
    public void setCategory(String category) {
        this.category = (category == null || category.isBlank()) ? "Classic Boxes" : category;
    }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public Integer getStockQuantity() { return stockQuantity; }
    public void setStockQuantity(Integer stockQuantity) { this.stockQuantity = stockQuantity; }
}