package pl.hitmacros.account;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import pl.hitmacros.measurement.MeasurementRepository;

@Service
@Transactional
public class HouseholdService {

    private static final String ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // bez 0/O, 1/I
    private static final Duration INVITE_TTL = Duration.ofDays(7);
    private static final int MAX_MEMBERS = 2;

    private final UserAccountRepository users;
    private final HouseholdRepository households;
    private final HouseholdInviteRepository invites;
    private final MeasurementRepository measurements;
    private final SecureRandom random = new SecureRandom();

    public HouseholdService(UserAccountRepository users, HouseholdRepository households,
                            HouseholdInviteRepository invites, MeasurementRepository measurements) {
        this.users = users;
        this.households = households;
        this.invites = invites;
        this.measurements = measurements;
    }

    /** Tworzy jednorazowy kod zaproszenia. Działa tylko, gdy w parze jest jeszcze wolne miejsce. */
    public InviteResponse createInvite(UserAccount me) {
        long householdId = requireHousehold(me);
        if (users.countByHouseholdId(householdId) >= MAX_MEMBERS) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ta para jest już pełna");
        }
        invites.deleteByHouseholdId(householdId); // poprzedni kod przestaje działać
        String code = randomCode();
        Instant expires = Instant.now().plus(INVITE_TTL);
        invites.save(new HouseholdInvite(code, householdId, me.getId(), expires));
        return new InviteResponse(code, expires);
    }

    /**
     * Przenosi konto do gospodarstwa z zaproszenia. Dozwolone tylko, gdy własne gospodarstwo
     * konta jest puste (bez pomiarów i bez innych członków), żeby nic nie przepadło.
     */
    public void join(UserAccount me, String code) {
        HouseholdInvite invite = invites.findById(code.trim().toUpperCase())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Nieznany kod zaproszenia"));
        if (invite.getExpiresAt().isBefore(Instant.now())) {
            invites.deleteById(invite.getCode());
            throw new ResponseStatusException(HttpStatus.GONE, "Kod zaproszenia wygasł");
        }
        Long target = invite.getHouseholdId();
        if (target.equals(me.getHouseholdId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Już jesteś w tej parze");
        }
        if (users.countByHouseholdId(target) >= MAX_MEMBERS) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ta para jest już pełna");
        }
        Long old = me.getHouseholdId();
        if (old != null) {
            if (users.countByHouseholdId(old) > 1) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Twoje konto ma już innych członków; nie można go przenieść");
            }
            if (measurements.existsByHouseholdId(old)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Twoje gospodarstwo ma już pomiary; nie można go scalić z parą");
            }
        }
        me.moveToHousehold(target);
        users.save(me);
        invites.delete(invite);
        if (old != null) {
            invites.deleteByHouseholdId(old);
            households.deleteById(old);
        }
    }

    public List<UserAccount> members(UserAccount me) {
        return users.findAllByHouseholdId(requireHousehold(me));
    }

    private long requireHousehold(UserAccount me) {
        if (me.getHouseholdId() == null) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Konto nie ma gospodarstwa");
        }
        return me.getHouseholdId();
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
