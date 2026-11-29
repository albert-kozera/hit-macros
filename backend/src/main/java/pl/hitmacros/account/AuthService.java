package pl.hitmacros.account;

import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
public class AuthService {

    /** Gospodarstwo pierwszej pary (seed z V3). Pierwsze konto dostaje je i rolę ADMIN. */
    static final long FIRST_HOUSEHOLD_ID = 1L;

    private final UserAccountRepository users;
    private final HouseholdRepository households;
    private final PasswordEncoder passwordEncoder;
    private final JwtEncoder jwtEncoder;
    private final Duration ttl;

    public AuthService(UserAccountRepository users, HouseholdRepository households,
                       PasswordEncoder passwordEncoder, JwtEncoder jwtEncoder,
                       @Value("${app.jwt.ttl-days:30}") long ttlDays) {
        this.users = users;
        this.households = households;
        this.passwordEncoder = passwordEncoder;
        this.jwtEncoder = jwtEncoder;
        this.ttl = Duration.ofDays(ttlDays);
    }

    public AuthResponse register(String email, String password, String displayName) {
        String normalized = normalizeEmail(email);
        if (users.existsByEmail(normalized)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Konto z tym adresem już istnieje");
        }
        // Pierwsze konto przejmuje gospodarstwo pierwszej pary i rolę ADMIN.
        boolean first = users.count() == 0;
        Long householdId = first
                ? FIRST_HOUSEHOLD_ID
                : households.save(new Household("Nasza para")).getId();
        UserAccount user = users.save(new UserAccount(
                normalized,
                passwordEncoder.encode(password),
                displayName.trim(),
                first ? "ADMIN" : "USER",
                householdId));
        return new AuthResponse(token(user), user.getId());
    }

    @Transactional(readOnly = true)
    public AuthResponse login(String email, String password) {
        UserAccount user = users.findByEmail(normalizeEmail(email))
                .filter(u -> passwordEncoder.matches(password, u.getPasswordHash()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                        "Nieprawidłowy e-mail lub hasło"));
        return new AuthResponse(token(user), user.getId());
    }

    private String token(UserAccount user) {
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .subject(String.valueOf(user.getId()))
                .issuedAt(now)
                .expiresAt(now.plus(ttl))
                .claim("role", user.getRole())
                .build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        return jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
    }

    static String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    public record AuthResponse(String token, Long userId) {
    }
}
