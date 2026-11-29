package pl.hitmacros.account;

import pl.hitmacros.web.ApiException;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;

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
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "ACCOUNT_NOT_FOUND", "Account does not exist"));
    }

    public Person person(UserAccount account) {
        return persons.findById(account.getPersonId())
                .orElseThrow(() -> new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "ACCOUNT_HAS_NO_PERSON", "Account has no person"));
    }

    public long householdId(Jwt jwt) {
        return person(account(jwt)).getHouseholdId();
    }
}
