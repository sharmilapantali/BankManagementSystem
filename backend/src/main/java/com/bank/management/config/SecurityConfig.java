package com.bank.management.config;

import com.bank.management.repository.CustomerRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;

import java.util.Locale;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {
    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }

    @Bean
    UserDetailsService users(CustomerRepository customers, PasswordEncoder encoder,
                             @Value("${ADMIN_EMAIL:}") String admin,
                             @Value("${ADMIN_PASSWORD:}") String password) {
        if (admin.isBlank() != password.isBlank() || (!admin.isBlank() &&
                (password.length() < 12 || password.getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72))) {
            throw new IllegalStateException("Set both admin settings with a 12 character minimum, 72 byte maximum password");
        }
        String hash = admin.isBlank() ? null : encoder.encode(password);
        return email -> {
            if (hash != null && admin.equalsIgnoreCase(email)) {
                return User.withUsername("admin").password(hash).roles("ADMIN").build();
            }
            var customer = customers.findByEmail(email.toLowerCase(Locale.ROOT))
                    .orElseThrow(() -> new UsernameNotFoundException("Unknown user"));
            return User.withUsername(customer.getId().toString()).password(customer.getPassword())
                    .roles("CUSTOMER").build();
        };
    }

    @Bean
    HttpSessionSecurityContextRepository sessions() {
        return new HttpSessionSecurityContextRepository();
    }

    @Bean
    SecurityFilterChain filter(HttpSecurity http, HttpSessionSecurityContextRepository sessions) throws Exception {
        return http.securityContext(c -> c.securityContextRepository(sessions))
                .requestCache(c -> c.disable())
                .authorizeHttpRequests(r -> r
                        .requestMatchers(HttpMethod.GET, "/api/auth/csrf", "/", "/index.html", "/assets/**", "/favicon.ico", "/favicon.svg").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/auth/login", "/api/customers").permitAll()
                        .requestMatchers("/api/**").authenticated()
                        .anyRequest().denyAll())
                .exceptionHandling(e -> e.authenticationEntryPoint((req, res, ex) -> res.setStatus(401)))
                .logout(l -> l.logoutUrl("/api/auth/logout").logoutSuccessHandler((req, res, auth) -> res.setStatus(204)))
                .build();
    }
}
