package com.bank.management.service;

import com.bank.management.exception.InvalidOperationException;
import com.bank.management.exception.ResourceNotFoundException;
import com.bank.management.model.Account;
import com.bank.management.model.Customer;
import com.bank.management.model.Transaction;
import com.bank.management.repository.AccountRepository;
import com.bank.management.repository.CustomerRepository;
import com.bank.management.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AccountService {

    private final AccountRepository accountRepository;
    private final CustomerRepository customerRepository;
    private final TransactionRepository transactionRepository;

    // CREATE
    @Transactional
    public Account createAccount(Long customerId, Account account) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + customerId));

        account.setId(null);
        account.setAccountNumber(null);
        account.setStatus(Account.AccountStatus.ACTIVE);
        account.setCustomer(customer);
        if (account.getBalance() == null) {
            account.setBalance(BigDecimal.ZERO);
        }
        if (account.getBalance().signum() != 0) validateAmount(account.getBalance());
        Account saved = accountRepository.save(account);
        if (saved.getBalance().signum() > 0) {
            recordTransaction(saved.getAccountNumber(), Transaction.TransactionType.DEPOSIT,
                    saved.getBalance(), saved.getBalance(), null);
        }
        return saved;
    }

    // READ (all)
    @Transactional(readOnly = true)
    public List<Account> getAllAccounts() {
        return accountRepository.findAll();
    }

    // READ (by id)
    @Transactional(readOnly = true)
    public Account getAccountById(Long id) {
        return accountRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found with id: " + id));
    }

    // READ (by account number)
    @Transactional(readOnly = true)
    public Account getAccountByNumber(String accountNumber) {
        return accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found with number: " + accountNumber));
    }

    // READ (all accounts for a customer)
    @Transactional(readOnly = true)
    public List<Account> getAccountsByCustomer(Long customerId) {
        return accountRepository.findByCustomerId(customerId);
    }

    // UPDATE (metadata only - type/status; balance is changed via transactions)
    @Transactional
    public Account updateAccount(Long id, Account updatedAccount) {
        Account existing = accountRepository.findLockedById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));
        existing.setAccountType(updatedAccount.getAccountType());
        if (updatedAccount.getStatus() != null) {
            existing.setStatus(updatedAccount.getStatus());
        }
        return accountRepository.save(existing);
    }

    // DELETE
    @Transactional
    public void deleteAccount(Long id) {
        Account existing = accountRepository.findLockedById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));
        if (existing.getBalance().signum() != 0) throw new InvalidOperationException("Empty the account first");
        accountRepository.delete(existing);
    }

    // DEPOSIT
    @Transactional
    public Account deposit(String accountNumber, BigDecimal amount) {
        validateAmount(amount);
        Account account = lockActive(accountNumber);

        account.setBalance(credit(account, amount));
        Account saved = accountRepository.save(account);

        recordTransaction(accountNumber, Transaction.TransactionType.DEPOSIT, amount, saved.getBalance(), null);
        return saved;
    }

    // WITHDRAW
    @Transactional
    public Account withdraw(String accountNumber, BigDecimal amount) {
        validateAmount(amount);
        Account account = lockActive(accountNumber);

        if (account.getBalance().compareTo(amount) < 0) {
            throw new InvalidOperationException("Insufficient funds in account: " + accountNumber);
        }

        account.setBalance(account.getBalance().subtract(amount));
        Account saved = accountRepository.save(account);

        recordTransaction(accountNumber, Transaction.TransactionType.WITHDRAWAL, amount, saved.getBalance(), null);
        return saved;
    }

    // TRANSFER
    @Transactional
    public void transfer(String fromAccountNumber, String toAccountNumber, BigDecimal amount) {
        validateAmount(amount);

        if (fromAccountNumber.equals(toAccountNumber)) {
            throw new InvalidOperationException("Cannot transfer to the same account");
        }

        // Lock in stable order even for opposite-direction transfers.
        boolean sourceFirst = fromAccountNumber.compareTo(toAccountNumber) < 0;
        Account first = lockActive(sourceFirst ? fromAccountNumber : toAccountNumber);
        Account second = lockActive(sourceFirst ? toAccountNumber : fromAccountNumber);
        Account fromAccount = sourceFirst ? first : second;
        Account toAccount = sourceFirst ? second : first;

        if (fromAccount.getBalance().compareTo(amount) < 0) {
            throw new InvalidOperationException("Insufficient funds in account: " + fromAccountNumber);
        }

        fromAccount.setBalance(fromAccount.getBalance().subtract(amount));
        toAccount.setBalance(credit(toAccount, amount));

        accountRepository.save(fromAccount);
        accountRepository.save(toAccount);

        recordTransaction(fromAccountNumber, Transaction.TransactionType.TRANSFER_OUT, amount, fromAccount.getBalance(), toAccountNumber);
        recordTransaction(toAccountNumber, Transaction.TransactionType.TRANSFER_IN, amount, toAccount.getBalance(), fromAccountNumber);
    }

    // Transaction history
    @Transactional(readOnly = true)
    public List<Transaction> getTransactionHistory(String accountNumber) {
        // Ensure account exists first
        getAccountByNumber(accountNumber);
        return transactionRepository.findByAccountNumberOrderByTimestampDesc(accountNumber);
    }

    private void recordTransaction(String accountNumber, Transaction.TransactionType type,
                                    BigDecimal amount, BigDecimal balanceAfter, String relatedAccountNumber) {
        Transaction transaction = new Transaction();
        transaction.setAccountNumber(accountNumber);
        transaction.setType(type);
        transaction.setAmount(amount);
        transaction.setBalanceAfterTransaction(balanceAfter);
        transaction.setRelatedAccountNumber(relatedAccountNumber);
        transactionRepository.save(transaction);
    }

    private Account lockActive(String number) {
        Account account = accountRepository.findLockedByAccountNumber(number)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));
        if (!number.equals(account.getAccountNumber()) || account.getStatus() != Account.AccountStatus.ACTIVE) {
            throw new InvalidOperationException("A valid active account is required");
        }
        return account;
    }

    private BigDecimal credit(Account account, BigDecimal amount) {
        BigDecimal result = account.getBalance().add(amount);
        validateAmount(result);
        return result;
    }

    private void validateAmount(BigDecimal amount) {
        if (amount == null || amount.signum() <= 0 || amount.scale() > 2
                || amount.compareTo(new BigDecimal("99999999999999999.99")) > 0) {
            throw new InvalidOperationException("Use a positive amount with up to 17 whole digits and two decimal places");
        }
    }
}
