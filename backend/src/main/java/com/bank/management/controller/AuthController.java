package com.bank.management.controller;

import com.bank.management.dto.CustomerView;
import com.bank.management.service.CustomerService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.*;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    private final AuthenticationConfiguration config;
    private final HttpSessionSecurityContextRepository sessions;
    private final CustomerService customers;

    record Login(String email, String password) {}
    record SessionView(String role, CustomerView customer) {}

    @GetMapping("/csrf")
    public Map<String, String> csrf(CsrfToken token) {
        return Map.of("token", token.getToken());
    }

    @PostMapping("/login")
    public SessionView login(@RequestBody Login login, HttpServletRequest request,
                             HttpServletResponse response) throws Exception {
        if (login.email() == null || login.password() == null ||
                login.password().getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72) {
            throw new BadCredentialsException("Invalid credentials");
        }
        Authentication auth = config.getAuthenticationManager().authenticate(
                UsernamePasswordAuthenticationToken.unauthenticated(login.email(), login.password()));
        var view = me(auth);
        if (request.getSession(false) != null) request.getSession().invalidate();
        var context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(auth);
        SecurityContextHolder.setContext(context);
        sessions.saveContext(context, request, response);
        return view;
    }

    @GetMapping("/me")
    public SessionView me(Authentication auth) {
        if (auth.getName().equals("admin")) return new SessionView("ADMIN", null);
        return new SessionView("CUSTOMER", CustomerView.of(customers.getCustomerById(Long.valueOf(auth.getName()))));
    }
}
