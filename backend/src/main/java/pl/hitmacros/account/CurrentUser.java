package pl.hitmacros.account;

import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

/** Rozwiązuje token na konto i gospodarstwo. Dane zawsze zawężamy do gospodarstwa tego konta. */
@Component
public class CurrentUser {

    private final UserAccountRepository users;

    public CurrentUser(UserAccountRepository users) {
        this.users = users;
    }

    public UserAccount account(Jwt jwt) {
        return users.findById(Long.valueOf(jwt.getSubject()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Konto nie istnieje"));
    }

    /** Id gospodarstwa; konto bez pary nie ma dostępu do danych. */
    public long householdId(Jwt jwt) {
        Long householdId = account(jwt).getHouseholdId();
        if (householdId == null) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Najpierw połącz konto z partnerem");
        }
        return householdId;
    }
}
