package finalProject.doughnut_drop.dto;

import java.math.BigDecimal;

public record orderItemsResponseDTO(
        Long doughnutId,
        String flavorName,
        Integer quantity,
        BigDecimal unitPrice,
        BigDecimal subtotal
) {}