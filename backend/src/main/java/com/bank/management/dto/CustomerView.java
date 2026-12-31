package com.bank.management.dto;

import com.bank.management.model.Customer;
import java.time.LocalDateTime;

public record CustomerView(Long id, String name, String email, String phoneNumber, String address,
                           LocalDateTime createdAt) {
    public static CustomerView of(Customer customer) {
        return new CustomerView(customer.getId(), customer.getName(), customer.getEmail(),
                customer.getPhoneNumber(), customer.getAddress(), customer.getCreatedAt());
    }
}
