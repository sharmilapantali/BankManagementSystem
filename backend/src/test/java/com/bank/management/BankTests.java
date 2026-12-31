package com.bank.management;

import com.bank.management.exception.InvalidOperationException;
import com.bank.management.model.Account;
import com.bank.management.model.Customer;
import com.bank.management.repository.CustomerRepository;
import com.bank.management.service.AccountService;
import com.bank.management.service.CustomerService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.*;

import static org.assertj.core.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {"ADMIN_EMAIL=test-admin@example.invalid", "ADMIN_PASSWORD=test-only-example", "DEMO_PASSWORD="})
@ActiveProfiles("demo")
@AutoConfigureMockMvc
class BankTests {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;
    @Autowired AccountService accounts;
    @Autowired CustomerService customers;
    @Autowired CustomerRepository repository;

    Account open() {
        var customer = new Customer();
        customer.setName("Example");
        customer.setEmail(UUID.randomUUID() + "@example.invalid");
        customer.setPassword("test-only-example");
        customer.setPhoneNumber("0123456789");
        var account = new Account();
        account.setAccountType(Account.AccountType.SAVINGS);
        account.setBalance(BigDecimal.TEN);
        return accounts.createAccount(customers.createCustomer(customer).getId(), account);
    }

    @Test
    void transferUpdatesBothLedgersAndRejectsInvalidAmounts() {
        String a = open().getAccountNumber(), b = open().getAccountNumber();
        accounts.transfer(a, b, new BigDecimal("3.20"));
        for (String amount : List.of("0", "-1", "0.001", "6.81")) {
            assertThatThrownBy(() -> accounts.transfer(a, b, new BigDecimal(amount)))
                    .isInstanceOf(InvalidOperationException.class);
        }
        assertThatThrownBy(() -> accounts.transfer(a, a, BigDecimal.ONE)).isInstanceOf(InvalidOperationException.class);
        assertThat(accounts.getAccountByNumber(a).getBalance()).isEqualByComparingTo("6.80");
        assertThat(accounts.getAccountByNumber(b).getBalance()).isEqualByComparingTo("13.20");
        assertThat(accounts.getTransactionHistory(a)).hasSize(2).anyMatch(t -> b.equals(t.getRelatedAccountNumber()));
        assertThat(accounts.getTransactionHistory(b)).hasSize(2).anyMatch(t -> a.equals(t.getRelatedAccountNumber()));
    }

    @Test
    void concurrentWithdrawalsCannotOverdraw() throws Exception {
        var pool = Executors.newFixedThreadPool(2);
        try {
            String number = open().getAccountNumber();
            var gate = new CyclicBarrier(2);
            Callable<Boolean> withdraw = () -> {
                gate.await(5, TimeUnit.SECONDS);
                try {
                    accounts.withdraw(number, BigDecimal.TEN);
                    return true;
                } catch (InvalidOperationException ex) {
                    return false;
                }
            };
            var results = pool.invokeAll(List.of(withdraw, withdraw));
            assertThat(List.of(results.get(0).get(), results.get(1).get())).containsExactlyInAnyOrder(true, false);
            assertThat(accounts.getAccountByNumber(number).getBalance()).isEqualByComparingTo("0");
        } finally {
            pool.shutdownNow();
        }
    }

    MockHttpServletRequestBuilder mutation(MockHttpSession session, String path, String json) throws Exception {
        var body = mvc.perform(get("/api/auth/csrf").session(session)).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return post(path).session(session).header("X-CSRF-TOKEN", mapper.readTree(body).get("token").asText())
                .contentType("application/json").content(json);
    }

    MockHttpSession login(String email) throws Exception {
        var result = mvc.perform(mutation(new MockHttpSession(), "/api/auth/login",
                "{\"email\":\"" + email + "\",\"password\":\"test-only-example\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.customer.password").doesNotExist()).andReturn();
        return (MockHttpSession) result.getRequest().getSession(false);
    }

    @Test
    void sessionRoleAndOwnershipAreEnforced() throws Exception {
        Account own = open(), other = open();
        String email = own.getCustomer().getEmail();
        assertThat(repository.findByEmail(email).orElseThrow().getPassword()).startsWith("$2");
        mvc.perform(get("/api/customers")).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/auth/login")).andExpect(status().isForbidden());
        mvc.perform(mutation(new MockHttpSession(), "/api/auth/login",
                "{\"email\":\"" + email + "\",\"password\":\"wrong\"}")).andExpect(status().isUnauthorized());
        var session = login(email);
        mvc.perform(get("/api/customers").session(session)).andExpect(status().isForbidden());
        mvc.perform(get("/api/accounts/" + own.getId()).session(session)).andExpect(status().isOk())
                .andExpect(jsonPath("$.customer.password").doesNotExist());
        mvc.perform(get("/api/accounts/" + other.getId()).session(session)).andExpect(status().isForbidden());
        mvc.perform(get("/api/accounts/" + other.getAccountNumber() + "/transactions").session(session))
                .andExpect(status().isForbidden());
        mvc.perform(mutation(session, "/api/accounts/transfer",
                "{\"fromAccountNumber\":\"" + other.getAccountNumber() + "\",\"toAccountNumber\":\""
                        + own.getAccountNumber() + "\",\"amount\":1}")).andExpect(status().isForbidden());
        mvc.perform(get("/api/customers").session(login("test-admin@example.invalid")))
                .andExpect(status().isOk()).andExpect(jsonPath("$[*].password").doesNotExist());
        mvc.perform(mutation(session, "/api/auth/logout", "")).andExpect(status().isNoContent());
        assertThat(session.isInvalid()).isTrue();
    }
}
