package pl.hitmacros.account;

import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import pl.hitmacros.web.ApiException;

/**
 * Limits failed login attempts per account (e-mail), not per IP: on the Mikrus platform every
 * visitor reaches the app from the same front-proxy address, so an IP limit would lock everyone out.
 * Failures are counted in a sliding window; a successful login clears the counter.
 */
@Component
public class LoginThrottle {

    static final int MAX_FAILURES = 5;
    static final Duration WINDOW = Duration.ofMinutes(15);

    private record Failures(int count, Instant windowStart) {
    }

    private final ConcurrentHashMap<String, Failures> failures = new ConcurrentHashMap<>();

    /** Throws if the account is currently locked. Call before checking the password. */
    public void ensureNotLocked(String email) {
        Failures f = failures.get(email);
        if (f == null) {
            return;
        }
        if (f.windowStart().plus(WINDOW).isBefore(Instant.now())) {
            failures.remove(email);
            return;
        }
        if (f.count() >= MAX_FAILURES) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "TOO_MANY_ATTEMPTS",
                    "Too many failed attempts. Try again in 15 minutes.");
        }
    }

    public void recordFailure(String email) {
        failures.merge(email, new Failures(1, Instant.now()), (old, ignored) -> {
            boolean expired = old.windowStart().plus(WINDOW).isBefore(Instant.now());
            return expired ? new Failures(1, Instant.now()) : new Failures(old.count() + 1, old.windowStart());
        });
    }

    public void recordSuccess(String email) {
        failures.remove(email);
    }
}
