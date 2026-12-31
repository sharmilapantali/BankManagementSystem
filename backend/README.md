# Bank simulation API

Java 17, Spring Boot, Spring Security, JPA and Maven. See the [project guide](../README.md) for frontend and hosting instructions. Use fictional data only.

## Run and test

Run `mvn test` to exercise the API and transactional services against H2. Set `SPRING_PROFILES_ACTIVE=demo` and run `mvn spring-boot:run` to start an empty in-memory database on port 8080 (override with `PORT`). The optional `DEMO_PASSWORD` creates a fictional `demo@example.invalid` account with 1,000 units in this profile only. Data disappears on shutdown. Never point the demo profile at a persistent database because it uses schema creation and deletion.

For MySQL, leave the demo profile off and supply `DB_URL`, `DB_USERNAME` and `DB_PASSWORD` as environment variables. Use a new empty database. Hibernate updates its schema on startup. Previous plaintext credentials are unsupported. Preserve the old database separately and rotate exposed credentials.

## Authentication and permissions

- Keep the session cookie. Fetch `GET /api/auth/csrf` and send its `token` in the `X-CSRF-TOKEN` header for all writes. Fetch another token after login or logout.
- Register using `POST /api/customers` with JSON fields `name`, `email`, `phoneNumber` (10 digits), optional `address` and `password` (at least 8 characters, at most 72 UTF-8 bytes). Passwords are hashed with BCrypt.
- Send `email` and `password` to `POST /api/auth/login`. Restore the current role and profile using `GET /api/auth/me`. End the session using `POST /api/auth/logout`.
- To enable an administrator, set both `ADMIN_EMAIL` and `ADMIN_PASSWORD` (at least 12 characters and at most 72 UTF-8 bytes). Only administrators can list every record, edit profiles, change account metadata or delete records.
- Customers can read their own profile, open and inspect their own accounts, view their history and initiate operations on those accounts. Transfers can credit another active account. Opening balances and deposits simulate funds. Empty accounts before deletion and remove their accounts before deleting a customer.
- Use JSON `amount` with up to two decimal places, plus `fromAccountNumber` and `toAccountNumber` for transfers. Writes lock account rows in account-number order and save both transfer records in one database transaction.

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
