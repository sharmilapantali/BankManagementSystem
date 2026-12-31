package com.bank.management.controller;

import com.bank.management.model.Customer;
import com.bank.management.service.CustomerService;
import com.bank.management.dto.CustomerView;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customers")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerService customerService;

    // CREATE
    @PostMapping
    public ResponseEntity<CustomerView> createCustomer(@Valid @RequestBody Customer customer) {
        Customer created = customerService.createCustomer(customer);
        return new ResponseEntity<>(CustomerView.of(created), HttpStatus.CREATED);
    }

    // READ ALL
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<CustomerView>> getAllCustomers() {
        return ResponseEntity.ok(customerService.getAllCustomers().stream().map(CustomerView::of).toList());
    }

    // READ ONE
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or #id.toString() == authentication.name")
    public ResponseEntity<CustomerView> getCustomerById(@PathVariable Long id) {
        return ResponseEntity.ok(CustomerView.of(customerService.getCustomerById(id)));
    }

    // UPDATE
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CustomerView> updateCustomer(@PathVariable Long id,
                                                     @Valid @RequestBody Customer customer) {
        return ResponseEntity.ok(CustomerView.of(customerService.updateCustomer(id, customer)));
    }

    // DELETE
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteCustomer(@PathVariable Long id) {
        customerService.deleteCustomer(id);
        return ResponseEntity.noContent().build();
    }
}
