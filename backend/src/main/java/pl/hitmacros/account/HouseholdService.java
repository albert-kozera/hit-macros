package pl.hitmacros.account;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pl.hitmacros.web.ApiException;
import pl.hitmacros.measurement.MeasurementRepository;

/**
 * Forming a couple ("duo"). Two ways in, both move a single-person household into another one:
 * <ul>
 *   <li>invite: one account creates a code, the other enters it;</li>
 *   <li>claim: an account takes over a start person (Oliwia, Albert) that no account owns yet.</li>
 * </ul>
 * Persons carry their measurements with them, so there are no name collisions to resolve.
 */
@Service
@Transactional
public class HouseholdService {

    private static final String ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O, 1/I
    private static final Duration INVITE_TTL = Duration.ofDays(7);
    private static final int MAX_PERSONS = 2;

    private final UserAccountRepository users;
    private final HouseholdRepository households;
    private final HouseholdInviteRepository invites;
    private final PersonRepository persons;
    private final MeasurementRepository measurements;
    private final CurrentUser currentUser;
    private final SecureRandom random = new SecureRandom();

    public HouseholdService(UserAccountRepository users, HouseholdRepository households,
                            HouseholdInviteRepository invites, PersonRepository persons,
                            MeasurementRepository measurements, CurrentUser currentUser) {
        this.users = users;
        this.households = households;
        this.invites = invites;
        this.persons = persons;
        this.measurements = measurements;
        this.currentUser = currentUser;
    }

    /** Creates a one-time invite code. Only possible while the household has a free seat. */
    public InviteResponse createInvite(UserAccount me) {
        long householdId = currentUser.person(me).getHouseholdId();
        if (persons.countByHouseholdId(householdId) >= MAX_PERSONS) {
            throw new ApiException(HttpStatus.CONFLICT, "COUPLE_FULL", "This couple is already full");
        }
        invites.deleteByHouseholdId(householdId); // the previous code stops working
        String code = randomCode();
        Instant expires = Instant.now().plus(INVITE_TTL);
        invites.save(new HouseholdInvite(code, householdId, me.getId(), expires));
        return new InviteResponse(code, expires);
    }

    /** Moves the caller's person (with its measurements) into the inviter's household. */
    public void join(UserAccount me, String code) {
        HouseholdInvite invite = invites.findById(code.trim().toUpperCase())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "INVITE_NOT_FOUND", "Unknown invite code"));
        if (invite.getExpiresAt().isBefore(Instant.now())) {
            invites.deleteById(invite.getCode());
            throw new ApiException(HttpStatus.GONE, "INVITE_EXPIRED", "Invite code has expired");
        }
        Long target = invite.getHouseholdId();
        Person mine = currentUser.person(me);
        if (target.equals(mine.getHouseholdId())) {
            throw new ApiException(HttpStatus.CONFLICT, "ALREADY_IN_COUPLE", "You are already in this couple");
        }
        if (persons.countByHouseholdId(target) >= MAX_PERSONS) {
            throw new ApiException(HttpStatus.CONFLICT, "COUPLE_FULL", "This couple is already full");
        }
        Long old = mine.getHouseholdId();
        if (persons.countByHouseholdId(old) > 1) {
            throw new ApiException(HttpStatus.CONFLICT, "HOUSEHOLD_NOT_EMPTY",
                    "Your household has more than one person and cannot be merged");
        }
        mine.moveToHousehold(target);
        persons.save(mine);
        invites.delete(invite);
        invites.deleteByHouseholdId(old);
        households.deleteById(old);
    }

    /** Start persons that no account owns yet, for the "take over" screen. */
    @Transactional(readOnly = true)
    public List<Person> claimable() {
        return persons.findUnclaimed();
    }

    /**
     * The caller takes over an unclaimed start person. Allowed only while the caller's own
     * person has no measurements, so nothing is lost. The caller's old single-person household is removed.
     */
    public void claim(UserAccount me, UUID personId) {
        Person target = persons.findById(personId)
                .filter(Person::isClaimable)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "CLAIM_NOT_AVAILABLE", "Nothing to take over"));
        if (users.findByPersonId(target.getId()).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "PERSON_HAS_ACCOUNT", "This person already has an account");
        }
        Person mine = currentUser.person(me);
        if (measurements.existsByPersonId(mine.getId())) {
            throw new ApiException(HttpStatus.CONFLICT, "OWN_DATA_PRESENT",
                    "Your own person already has measurements; they cannot be dropped");
        }
        Long old = mine.getHouseholdId();
        if (persons.countByHouseholdId(old) > 1) {
            throw new ApiException(HttpStatus.CONFLICT, "HOUSEHOLD_NOT_EMPTY",
                    "Your household has more than one person and cannot be merged");
        }
        me.linkPerson(target.getId());
        users.saveAndFlush(me);        // re-point the account before its old person disappears
        persons.delete(mine);
        invites.deleteByHouseholdId(old);
        if (!old.equals(target.getHouseholdId())) {
            households.deleteById(old);
        }
    }

    private String randomCode() {
        StringBuilder sb = new StringBuilder(8);
        for (int i = 0; i < 8; i++) {
            sb.append(ALPHABET.charAt(random.nextInt(ALPHABET.length())));
        }
        return sb.toString();
    }

    public record InviteResponse(String code, Instant expiresAt) {
    }
}
