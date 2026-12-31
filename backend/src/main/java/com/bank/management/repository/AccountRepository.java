package com.bank.management.repository;

import com.bank.management.model.Account;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AccountRepository extends JpaRepository<Account, Long> {
    Optional<Account> findByAccountNumber(String accountNumber);
    List<Account> findByCustomerId(Long customerId);
    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    Optional<Account> findLockedByAccountNumber(String accountNumber);

    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    Optional<Account> findLockedById(Long id);

    boolean existsByAccountNumberAndCustomerId(String accountNumber, Long customerId);
    boolean existsByIdAndCustomerId(Long id, Long customerId);
}
