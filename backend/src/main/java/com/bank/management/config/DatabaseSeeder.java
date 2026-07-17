package com.bank.management.config;

import com.bank.management.model.Account;
import com.bank.management.model.Customer;
import com.bank.management.model.Transaction;
import com.bank.management.repository.AccountRepository;
import com.bank.management.repository.CustomerRepository;
import com.bank.management.repository.TransactionRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;

@Configuration
public class DatabaseSeeder {

    @Bean
    CommandLineRunner initDatabase(CustomerRepository customerRepository,
                                   AccountRepository accountRepository,
                                   TransactionRepository transactionRepository) {
        return args -> {
            String customerEmail = "customer@aurabank.com";
            Customer customer = customerRepository.findByEmail(customerEmail).orElse(null);
            
            if (customer == null) {
                // If customer doesn't exist, create them
                customer = new Customer();
                customer.setName("Jane Doe");
                customer.setEmail(customerEmail);
                customer.setPhoneNumber("9876543210");
                customer.setPassword("password");
                customer.setAddress("123 Financial District, NY");
                customer = customerRepository.save(customer);
                System.out.println("Database Seeding: Registered default customer (" + customerEmail + " / password)");
            } else {
                // If customer exists, ensure password is set to "password"
                customer.setPassword("password");
                customer = customerRepository.save(customer);
                System.out.println("Database Seeding: Ensured default customer password is 'password'");
            }
            
            // Ensure the customer has at least one active savings account
            if (accountRepository.findByCustomerId(customer.getId()).isEmpty()) {
                Account savingsAccount = new Account();
                savingsAccount.setAccountType(Account.AccountType.SAVINGS);
                savingsAccount.setBalance(new BigDecimal("5000.00"));
                savingsAccount.setCustomer(customer);
                Account savedAccount = accountRepository.save(savingsAccount);

                // Record initial deposit transaction
                Transaction transaction = new Transaction();
                transaction.setAccountNumber(savedAccount.getAccountNumber());
                transaction.setType(Transaction.TransactionType.DEPOSIT);
                transaction.setAmount(new BigDecimal("5000.00"));
                transaction.setBalanceAfterTransaction(new BigDecimal("5000.00"));
                transaction.setRelatedAccountNumber(null);
                transactionRepository.save(transaction);
                System.out.println("Database Seeding: Created default savings account for " + customerEmail);
            }
        };
    }
}
