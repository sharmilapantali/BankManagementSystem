# Bank Management System (Spring Boot)

A REST API for a simple bank management system built with Spring Boot 3, Spring Data JPA, and H2 (in-memory database). Includes full CRUD for **Customers** and **Accounts**, plus banking operations: deposit, withdraw, transfer, and transaction history.

## Tech Stack
- Java 17
- Spring Boot 3.3.2 (Web, Data JPA, Validation)
- H2 Database (in-memory — swap for MySQL/Postgres easily, see `application.properties`)
- Lombok
- Maven

## Project Structure
```
src/main/java/com/bank/management/
├── BankManagementSystemApplication.java
├── model/          (Customer, Account, Transaction entities)
├── repository/     (Spring Data JPA repositories)
├── service/        (business logic)
├── controller/      (REST controllers)
├── dto/            (request DTOs)
└── exception/       (custom exceptions + global handler)
```

## How to Run

1. **Prerequisites:** Java 17+ and Maven installed.
2. From the project root:
   ```bash
   mvn spring-boot:run
   ```
   Or build a jar and run it:
   ```bash
   mvn clean package
   java -jar target/bank-management-system-1.0.0.jar
   ```
3. The API runs on `http://localhost:8080`.
4. H2 console (view DB in browser): `http://localhost:8080/h2-console`
   - JDBC URL: `jdbc:h2:mem:bankdb`
   - Username: `sa`, no password

## API Endpoints

### Customer CRUD
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST   | `/api/customers` | Create a customer |
| GET    | `/api/customers` | List all customers |
| GET    | `/api/customers/{id}` | Get customer by id |
| PUT    | `/api/customers/{id}` | Update customer |
| DELETE | `/api/customers/{id}` | Delete customer |

**Sample create body:**
```json
{
  "name": "John Doe",
  "email": "john.doe@example.com",
  "phoneNumber": "9876543210",
  "address": "123 Main St"
}
```

### Account CRUD
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST   | `/api/accounts/customer/{customerId}` | Open a new account for a customer |
| GET    | `/api/accounts` | List all accounts |
| GET    | `/api/accounts/{id}` | Get account by internal id |
| GET    | `/api/accounts/number/{accountNumber}` | Get account by account number |
| GET    | `/api/accounts/customer/{customerId}` | List all accounts for a customer |
| PUT    | `/api/accounts/{id}` | Update account (type/status) |
| DELETE | `/api/accounts/{id}` | Delete account |

**Sample create body:**
```json
{
  "accountType": "SAVINGS",
  "balance": 1000.00
}
```
`accountType` can be `SAVINGS`, `CURRENT`, or `FIXED_DEPOSIT`.

### Banking Operations
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST   | `/api/accounts/{accountNumber}/deposit` | Deposit money |
| POST   | `/api/accounts/{accountNumber}/withdraw` | Withdraw money |
| POST   | `/api/accounts/transfer` | Transfer between two accounts |
| GET    | `/api/accounts/{accountNumber}/transactions` | View transaction history |

**Deposit / Withdraw body:**
```json
{ "amount": 500.00 }
```

**Transfer body:**
```json
{
  "fromAccountNumber": "ACC1234567890",
  "toAccountNumber": "ACC0987654321",
  "amount": 250.00
}
```

## Notes
- Account numbers are auto-generated (e.g. `ACC1A2B3C4D5E6F`).
- Validation errors return `400` with a field-level error map.
- Missing resources return `404` with a message.
- Business rule violations (insufficient funds, duplicate email, etc.) return `400`.
- `spring.jpa.hibernate.ddl-auto=update` auto-creates tables on startup — no manual SQL needed for a first run.
- To persist data across restarts, switch to a file-based or external database (MySQL/Postgres) — see the commented block at the bottom of `application.properties`.
