package pl.hitmacros.account;

import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

/** Resolves a token to its account, person and household. Data is always scoped to the household. */
@Component
public class CurrentUser {

    private final UserAccountRepository users;
    private final PersonRepository persons;

    public CurrentUser(UserAccountRepository users, PersonRepository persons) {
        this.users = users;
        this.persons = persons;
    }

    public UserAccount account(Jwt jwt) {
        return users.findById(UUID.fromString(jwt.getSubject()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account does not exist"));
    }

    public Person person(UserAccount account) {
        return persons.findById(account.getPersonId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Account has no person"));
    }

    public long householdId(Jwt jwt) {
        return person(account(jwt)).getHouseholdId();
    }
}
