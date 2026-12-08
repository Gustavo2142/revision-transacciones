package cl.revision.auth;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Autenticación", description = "Inicio de sesión del analista de demostración")
public class AuthController {

    private final UserAccountRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(UserAccountRepository userRepository,
                          PasswordEncoder passwordEncoder,
                          JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    @Operation(summary = "Iniciar sesión con usuario de demostración")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        UserAccount user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciales inválidas."));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciales inválidas.");
        }

        String token = jwtService.generateToken(user);
        return new LoginResponse(
                token,
                "Bearer",
                jwtService.getExpirationSeconds(),
                new UserProfile(user.getEmail(), user.getFullName(), user.getRole())
        );
    }

    @GetMapping("/me")
    @Operation(summary = "Obtener perfil del analista autenticado")
    public UserProfile me(@AuthenticationPrincipal JwtAuthenticationFilter.AuthenticatedAnalyst analyst) {
        if (analyst == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sesión no válida.");
        }
        return new UserProfile(analyst.email(), analyst.fullName(), analyst.role());
    }

    public record LoginRequest(
            @NotBlank(message = "El correo es obligatorio.")
            @Email(message = "Ingresa un correo válido.")
            String email,
            @NotBlank(message = "La contraseña es obligatoria.")
            String password
    ) {}

    public record UserProfile(String email, String fullName, String role) {}

    public record LoginResponse(
            String accessToken,
            String tokenType,
            long expiresInSeconds,
            UserProfile user
    ) {}
}
