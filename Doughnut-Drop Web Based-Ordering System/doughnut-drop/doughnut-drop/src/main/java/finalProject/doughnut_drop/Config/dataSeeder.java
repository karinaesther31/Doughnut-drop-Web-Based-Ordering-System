package finalProject.doughnut_drop.Config;

import finalProject.doughnut_drop.entity.DoughnutItem;
import finalProject.doughnut_drop.entity.userAccount;
import finalProject.doughnut_drop.repository.DoughnutRepository;
import finalProject.doughnut_drop.repository.userAccountRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;
import java.util.List;

@Configuration
public class dataSeeder {

    private record SeedAccount(
            String username,
            String password,
            String role,
            String fullName,
            String defaultAddress,
            String fulfillmentType
    ) {
    }

    @Bean
    CommandLineRunner seedDatabase(
            DoughnutRepository doughnutRepository,
            userAccountRepository userRepository,
            PasswordEncoder passwordEncoder
    ) {
        return args -> {
            if (doughnutRepository.count() == 0) {
                BigDecimal boxPrice = new BigDecimal("125.00");
                doughnutRepository.saveAll(List.of(
                        new DoughnutItem("Chocolate", boxPrice, 20),
                        new DoughnutItem("White Chocolate", boxPrice, 20),
                        new DoughnutItem("Strawberry", boxPrice, 20),
                        new DoughnutItem("Ube", boxPrice, 20),
                        new DoughnutItem("Matcha", boxPrice, 20)
                ));
            }

            List<SeedAccount> accounts = List.of(
                    new SeedAccount(
                            "Admin01",
                            "admin1231",
                            "ROLE_ADMIN",
                            "Store Admin",
                            "Doughnut Drop Store",
                            "PICK_UP"
                    ),
                    new SeedAccount(
                            "Staff01",
                            "Staff1231",
                            "ROLE_STAFF",
                            "Store Staff",
                            "Doughnut Drop Store",
                            "PICK_UP"
                    ),
                    new SeedAccount(
                            "Customer01",
                            "Customer1231",
                            "ROLE_USER",
                            "Sample Customer",
                            "Legazpi City, Albay",
                            "DELIVERY"
                    )
            );

            for (SeedAccount seed : accounts) {
                userAccount existing = userRepository.findAll().stream()
                        .filter(u -> seed.username().equalsIgnoreCase(u.getUsername()))
                        .findFirst()
                        .orElse(null);

                if (existing == null) {
                    userAccount account = new userAccount();
                    account.setFullName(seed.fullName());
                    account.setUsername(seed.username());
                    account.setEmail(seed.username().toLowerCase() + "@doughnutdrop.local");
                    account.setMobileNumber("09000000000");
                    account.setDefaultDeliveryAddress(seed.defaultAddress());
                    account.setDefaultFulfillmentType(seed.fulfillmentType());
                    account.setDefaultPaymentMethod("CASH");
                    account.setRole(seed.role());
                    account.setPassword(passwordEncoder.encode(seed.password()));
                    userRepository.save(account);
                } else if (existing.getRole() == null || existing.getRole().isBlank()) {
                    existing.setRole(seed.role());
                    userRepository.save(existing);
                }
            }
        };
    }
}