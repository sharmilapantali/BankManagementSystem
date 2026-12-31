package com.bank.management.service;

import com.bank.management.exception.InvalidOperationException;
import com.bank.management.exception.ResourceNotFoundException;
import com.bank.management.model.Customer;
import com.bank.management.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomerService {

    private final CustomerRepository customerRepository;

    private final org.springframework.security.crypto.password.PasswordEncoder encoder;

    @org.springframework.beans.factory.annotation.Value("${ADMIN_EMAIL:}")
    private String adminEmail;

    private String normalize(String email) {
        if (email.equalsIgnoreCase(adminEmail)) {
            throw new InvalidOperationException("Email unavailable");
        }
        return email.toLowerCase(java.util.Locale.ROOT);
    }

    // CREATE
    @Transactional
    public Customer createCustomer(Customer customer) {
        customer.setId(null);
        customer.setEmail(normalize(customer.getEmail()));
        customer.setPassword(encode(customer.getPassword()));
        if (customerRepository.existsByEmail(customer.getEmail())) {
            throw new InvalidOperationException("A customer with this email already exists");
        }
        return customerRepository.save(customer);
    }

    // READ (all)
    @Transactional(readOnly = true)
    public List<Customer> getAllCustomers() {
        return customerRepository.findAll();
    }

    // READ (by id)
    @Transactional(readOnly = true)
    public Customer getCustomerById(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + id));
    }

    // UPDATE
    @Transactional
    public Customer updateCustomer(Long id, Customer updatedCustomer) {
        Customer existing = getCustomerById(id);

        // Prevent duplicate email on update
        if (!existing.getEmail().equalsIgnoreCase(updatedCustomer.getEmail())
                && customerRepository.existsByEmail(updatedCustomer.getEmail())) {
            throw new InvalidOperationException("A customer with this email already exists");
        }

        existing.setName(updatedCustomer.getName());
        existing.setEmail(normalize(updatedCustomer.getEmail()));
        existing.setPhoneNumber(updatedCustomer.getPhoneNumber());
        existing.setAddress(updatedCustomer.getAddress());
        if (updatedCustomer.getPassword() != null && !updatedCustomer.getPassword().trim().isEmpty()) {
            existing.setPassword(encode(updatedCustomer.getPassword()));
        }

        return customerRepository.save(existing);
    }

    // DELETE
    @Transactional
    public void deleteCustomer(Long id) {
        Customer existing = getCustomerById(id);
        if (!existing.getAccounts().isEmpty()) throw new InvalidOperationException("Remove accounts first");
        customerRepository.delete(existing);
    }

    private String encode(String value) {
        if (value == null || value.isBlank() || value.length() < 8
                || value.getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72) {
            throw new InvalidOperationException("Password must be at least 8 characters and at most 72 bytes");
        }
        return encoder.encode(value);
    }
}
