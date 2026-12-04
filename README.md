 # Doughnut Drop — Running & Testing in Postman
 

## Prerequisites
* **Java & Maven** installed (or use the included Maven wrapper `./mvnw` / `mvnw.cmd`).
* **IntelliJ IDEA** ( for running `DoughnutDropApplication`).
* **Postman** installed.
* **H2 In-Memory Database (`create-drop`):** Tables are created fresh on every startup and reset when the application restarts.

---

## 1. Start the Application
1. Open the project in **IntelliJ IDEA** and run `DoughnutDropApplication` (or run `./mvnw spring-boot:run` from the project terminal).
2. Wait until the console logs that the application has started on `http://localhost:8080`.

---

## 2. Find Valid IDs (`customerId` & `doughnutId`)
`orderService` checks that the referenced `customerId` exists and has the `ROLE_USER` role (returning `400 Bad Request` with `"Account is not a customer account"` otherwise), and that `doughnutId` exists with available stock.

1. Open `http://localhost:8080/h2-console` in your browser.
2. Connect using JDBC URL `jdbc:h2:mem:doughnutdropdb`, username `sa`, and a blank password.
3. Run:
   ```sql
   SELECT ID, USERNAME, ROLE FROM USER_ACCOUNTS;
   SELECT ID, FLAVOR_NAME, STOCK_QUANTITY FROM DOUGHNUT_ITEMS;