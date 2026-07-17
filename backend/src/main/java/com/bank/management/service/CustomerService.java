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

    // CREATE
    @Transactional
    public Customer createCustomer(Customer customer) {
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
        existing.setEmail(updatedCustomer.getEmail());
        existing.setPhoneNumber(updatedCustomer.getPhoneNumber());
        existing.setAddress(updatedCustomer.getAddress());
        if (updatedCustomer.getPassword() != null && !updatedCustomer.getPassword().trim().isEmpty()) {
            existing.setPassword(updatedCustomer.getPassword());
        }

        return customerRepository.save(existing);
    }

    // DELETE
    @Transactional
    public void deleteCustomer(Long id) {
        Customer existing = getCustomerById(id);
        customerRepository.delete(existing);
    }

    // LOGIN
    @Transactional(readOnly = true)
    public Customer login(String email, String password) {
        Customer customer = customerRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("No customer found with email: " + email));
        
        if (!customer.getPassword().equals(password)) {
            throw new InvalidOperationException("Invalid password credentials");
        }
        
        return customer;
    }
}

