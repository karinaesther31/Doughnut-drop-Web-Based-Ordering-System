package finalProject.doughnut_drop.dto;

public record userProfileResponseDTO(
        Long id,
        String fullName,
        String username,
        String email,
        String mobileNumber,
        String defaultDeliveryAddress,
        String role
) {}