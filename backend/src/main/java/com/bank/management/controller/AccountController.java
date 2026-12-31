package com.bank.management.controller;

import com.bank.management.dto.AmountRequest;
import com.bank.management.dto.TransferRequest;
import com.bank.management.model.Account;
import com.bank.management.model.Transaction;
import com.bank.management.service.AccountService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/accounts")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;

    // CREATE - open a new account for a customer
    @PostMapping("/customer/{customerId}")
    @PreAuthorize("hasRole('ADMIN') or #customerId.toString() == authentication.name")
    public ResponseEntity<Account> createAccount(@PathVariable Long customerId,
                                                  @Valid @RequestBody Account account) {
        Account created = accountService.createAccount(customerId, account);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    // READ ALL
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Account>> getAllAccounts() {
        return ResponseEntity.ok(accountService.getAllAccounts());
    }

    // READ ONE (by internal id)
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or @accountRepository.existsByIdAndCustomerId(#id, authentication.name)")
    public ResponseEntity<Account> getAccountById(@PathVariable Long id) {
        return ResponseEntity.ok(accountService.getAccountById(id));
    }

    // READ ONE (by account number)
    @GetMapping("/number/{accountNumber}")
    @PreAuthorize("hasRole('ADMIN') or @accountRepository.existsByAccountNumberAndCustomerId(#accountNumber, authentication.name)")
    public ResponseEntity<Account> getAccountByNumber(@PathVariable String accountNumber) {
        return ResponseEntity.ok(accountService.getAccountByNumber(accountNumber));
    }

    // READ - all accounts belonging to a customer
    @GetMapping("/customer/{customerId}")
    @PreAuthorize("hasRole('ADMIN') or #customerId.toString() == authentication.name")
    public ResponseEntity<List<Account>> getAccountsByCustomer(@PathVariable Long customerId) {
        return ResponseEntity.ok(accountService.getAccountsByCustomer(customerId));
    }

    // UPDATE - account metadata (type/status)
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Account> updateAccount(@PathVariable Long id,
                                                  @Valid @RequestBody Account account) {
        return ResponseEntity.ok(accountService.updateAccount(id, account));
    }

    // DELETE
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteAccount(@PathVariable Long id) {
        accountService.deleteAccount(id);
        return ResponseEntity.noContent().build();
    }

    // DEPOSIT
    @PostMapping("/{accountNumber}/deposit")
    @PreAuthorize("hasRole('ADMIN') or @accountRepository.existsByAccountNumberAndCustomerId(#accountNumber, authentication.name)")
    public ResponseEntity<Account> deposit(@PathVariable String accountNumber,
                                            @Valid @RequestBody AmountRequest request) {
        return ResponseEntity.ok(accountService.deposit(accountNumber, request.getAmount()));
    }

    // WITHDRAW
    @PostMapping("/{accountNumber}/withdraw")
    @PreAuthorize("hasRole('ADMIN') or @accountRepository.existsByAccountNumberAndCustomerId(#accountNumber, authentication.name)")
    public ResponseEntity<Account> withdraw(@PathVariable String accountNumber,
                                             @Valid @RequestBody AmountRequest request) {
        return ResponseEntity.ok(accountService.withdraw(accountNumber, request.getAmount()));
    }

    // TRANSFER
    @PostMapping("/transfer")
    @PreAuthorize("hasRole('ADMIN') or @accountRepository.existsByAccountNumberAndCustomerId(#request.fromAccountNumber, authentication.name)")
    public ResponseEntity<Map<String, String>> transfer(@Valid @RequestBody TransferRequest request) {
        accountService.transfer(request.getFromAccountNumber(), request.getToAccountNumber(), request.getAmount());
        return ResponseEntity.ok(Map.of("message", "Transfer completed successfully"));
    }

    // TRANSACTION HISTORY
    @GetMapping("/{accountNumber}/transactions")
    @PreAuthorize("hasRole('ADMIN') or @accountRepository.existsByAccountNumberAndCustomerId(#accountNumber, authentication.name)")
    public ResponseEntity<List<Transaction>> getTransactionHistory(@PathVariable String accountNumber) {
        return ResponseEntity.ok(accountService.getTransactionHistory(accountNumber));
    }
}
