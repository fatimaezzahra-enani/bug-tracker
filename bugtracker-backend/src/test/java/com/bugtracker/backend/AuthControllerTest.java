package com.bugtracker.backend;

import com.bugtracker.backend.controller.AuthController;
import com.bugtracker.backend.dto.AuthResponse;
import com.bugtracker.backend.dto.LoginRequest;
import com.bugtracker.backend.dto.RegisterRequest;
import com.bugtracker.backend.model.Role;
import com.bugtracker.backend.model.User;
import com.bugtracker.backend.repository.UserRepository;
import com.bugtracker.backend.security.CustomUserDetailsService;
import com.bugtracker.backend.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Map;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthControllerTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private JwtService jwtService;

    private CustomUserDetailsService userDetailsService;
    private AuthController authController;

    @BeforeEach
    void setUp() {
        userDetailsService = new CustomUserDetailsService(userRepository);
        authController = new AuthController(
                userRepository,
                passwordEncoder,
                authenticationManager,
                userDetailsService,
                jwtService
        );
    }

    @Test
    void register_shouldReturn201AndToken_whenEmailNotUsed() {
        RegisterRequest request = new RegisterRequest();
        request.setName("Fatima");
        request.setEmail("fatima@example.com");
        request.setPassword("secret123");

        User savedUser = new User("Fatima", "fatima@example.com", "encodedPass", Role.ROLE_USER);

        when(userRepository.existsByEmail("fatima@example.com")).thenReturn(false);
        when(passwordEncoder.encode("secret123")).thenReturn("encodedPass");
        when(userRepository.findByEmail("fatima@example.com")).thenReturn(Optional.of(savedUser));
        when(jwtService.generateToken(any())).thenReturn("jwt-token");

        ResponseEntity<?> response = authController.register(request);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(response.getBody()).isInstanceOf(AuthResponse.class);
        AuthResponse body = (AuthResponse) response.getBody();
        assertThat(body.getToken()).isEqualTo("jwt-token");
        assertThat(body.getEmail()).isEqualTo("fatima@example.com");

        verify(userRepository).save(any(User.class));
        verify(passwordEncoder).encode("secret123");
    }

    @Test
    void register_shouldReturn400_whenEmailAlreadyExists() {
        RegisterRequest request = new RegisterRequest();
        request.setEmail("fatima@example.com");

        when(userRepository.existsByEmail("fatima@example.com")).thenReturn(true);

        ResponseEntity<?> response = authController.register(request);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        assertThat(response.getBody()).isInstanceOf(Map.class);
        verify(userRepository, never()).save(any());
        verify(passwordEncoder, never()).encode(any());
    }

    @Test
    void login_shouldAuthenticateAndReturn200WithToken() {
        LoginRequest request = new LoginRequest();
        request.setEmail("fatima@example.com");
        request.setPassword("secret123");

        User user = new User("Fatima", "fatima@example.com", "encodedPass", Role.ROLE_USER);

        when(userRepository.findByEmail("fatima@example.com")).thenReturn(Optional.of(user));
        when(jwtService.generateToken(any())).thenReturn("login-token");

        ResponseEntity<?> response = authController.login(request);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        AuthResponse body = (AuthResponse) response.getBody();
        assertThat(body.getToken()).isEqualTo("login-token");
        verify(authenticationManager).authenticate(any(UsernamePasswordAuthenticationToken.class));
    }
}