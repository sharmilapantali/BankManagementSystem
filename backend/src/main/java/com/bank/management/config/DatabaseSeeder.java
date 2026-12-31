package com.bank.management.config;

import com.bank.management.model.Account;
import com.bank.management.model.Customer;
import com.bank.management.service.AccountService;
import com.bank.management.service.CustomerService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

import java.math.BigDecimal;

@Configuration
@Profile("demo")
public class DatabaseSeeder {
    @Bean
    CommandLineRunner seed(CustomerService customers, AccountService accounts,
                           @Value("${DEMO_PASSWORD:}") String password) {
        return args -> {
            if (password.isBlank()) return;
            Customer customer = new Customer();
            customer.setName("Demo Customer");
            customer.setEmail("demo@example.invalid");
            customer.setPhoneNumber("0000000000");
            customer.setPassword(password);
            Customer saved = customers.createCustomer(customer);

            Account account = new Account();
            account.setAccountType(Account.AccountType.SAVINGS);
            account.setBalance(new BigDecimal("1000.00"));
            accounts.createAccount(saved.getId(), account);
        };
    }
}
