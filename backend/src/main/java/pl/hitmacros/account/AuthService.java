package pl.hitmacros.account;

import pl.hitmacros.web.ApiException;
import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.UUID;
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

/**
 * Registration creates a single-person household: a new account is always one person.
 * A couple is formed later by linking accounts (see HouseholdService).
 */
@Service
@Transactional
public class AuthService {

    private final UserAccountRepository users;
    private final HouseholdRepository households;
    private final PersonRepository persons;
    private final PasswordEncoder passwordEncoder;
    private final JwtEncoder jwtEncoder;
    private final Duration ttl;
    private final LoginThrottle throttle;

    public AuthService(UserAccountRepository users, HouseholdRepository households, PersonRepository persons,
                       PasswordEncoder passwordEncoder, JwtEncoder jwtEncoder, LoginThrottle throttle,
                       @Value("${app.jwt.ttl-days:30}") long ttlDays) {
        this.throttle = throttle;
        this.users = users;
        this.households = households;
        this.persons = persons;
        this.passwordEncoder = passwordEncoder;
        this.jwtEncoder = jwtEncoder;
        this.ttl = Duration.ofDays(ttlDays);
    }

    public AuthResponse register(String email, String password, String displayName) {
        String normalized = normalizeEmail(email);
        if (users.existsByEmail(normalized)) {
            throw new ApiException(HttpStatus.CONFLICT, "EMAIL_TAKEN", "An account with this e-mail already exists");
        }
        String name = displayName.trim();
        // The very first account is the administrator.
        boolean first = users.count() == 0;
        Long householdId = households.save(new Household(name)).getId();
        Person person = persons.save(new Person(householdId, name, false));
        UserAccount user = users.save(new UserAccount(normalized, passwordEncoder.encode(password), name,
                first ? "ADMIN" : "USER", person.getId()));
        return new AuthResponse(token(user), user.getId());
    }

    @Transactional(readOnly = true)
    public AuthResponse login(String email, String password) {
        String normalized = normalizeEmail(email);
        throttle.ensureNotLocked(normalized);
        UserAccount user = users.findByEmail(normalized)
                .filter(u -> passwordEncoder.matches(password, u.getPasswordHash()))
                .orElseThrow(() -> {
                    throttle.recordFailure(normalized);
                    return new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS",
                            "Wrong e-mail or password");
                });
        throttle.recordSuccess(normalized);
        return new AuthResponse(token(user), user.getId());
    }

    private String token(UserAccount user) {
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .subject(user.getId().toString())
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

    public record AuthResponse(String token, UUID userId) {
    }
}
