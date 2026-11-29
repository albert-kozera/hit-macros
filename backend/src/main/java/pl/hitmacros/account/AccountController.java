package pl.hitmacros.account;

import pl.hitmacros.web.ApiException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class AccountController {

    private final AuthService auth;
    private final HouseholdService households;
    private final CurrentUser currentUser;
    private final UserAccountRepository users;
    private final PersonRepository persons;

    public AccountController(AuthService auth, HouseholdService households, CurrentUser currentUser,
                             UserAccountRepository users, PersonRepository persons) {
        this.auth = auth;
        this.households = households;
        this.currentUser = currentUser;
        this.users = users;
        this.persons = persons;
    }

    public record RegisterRequest(
            @NotBlank @Email @Size(max = 255) String email,
            @NotBlank @Size(min = 8, max = 72, message = "password: 8 to 72 characters") String password,
            @NotBlank @Size(max = 40) String displayName) {
    }

    public record LoginRequest(@NotBlank String email, @NotBlank String password) {
    }

    public record JoinRequest(@NotBlank @Size(max = 16) String code) {
    }

    public record ClaimRequest(@NotNull UUID personId) {
    }

    public record PersonDto(UUID id, String displayName, boolean linked, String color) {
    }

    public record SettingsRequest(String theme, String columnOrder, String personColor) {
    }

    static final java.util.Set<String> THEMES = java.util.Set.of("light", "dark", "sepia", "ocean");
    static final java.util.Set<String> COLORS = java.util.Set.of("violet", "pink", "teal", "orange", "green", "blue");
    static final java.util.Set<String> COLUMN_ORDERS = java.util.Set.of("OWN_LEFT", "OWN_RIGHT");

    public record MeResponse(UUID id, String email, String displayName, String role,
                             UUID personId, Long householdId, List<PersonDto> persons,
                             String theme, String columnOrder) {
    }

    public record AdminUser(UUID id, String email, String displayName, String role, UUID personId) {
    }

    @PostMapping("/auth/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthService.AuthResponse register(@Valid @RequestBody RegisterRequest req) {
        return auth.register(req.email(), req.password(), req.displayName());
    }

    @PostMapping("/auth/login")
    public AuthService.AuthResponse login(@Valid @RequestBody LoginRequest req) {
        return auth.login(req.email(), req.password());
    }

    @GetMapping("/auth/me")
    public MeResponse me(@AuthenticationPrincipal Jwt jwt) {
        UserAccount me = currentUser.account(jwt);
        Person mine = currentUser.person(me);
        List<PersonDto> couple = persons.findAllByHouseholdId(mine.getHouseholdId()).stream()
                .map(p -> new PersonDto(p.getId(), p.getDisplayName(), users.findByPersonId(p.getId()).isPresent(),
                        p.getColor()))
                .toList();
        return new MeResponse(me.getId(), me.getEmail(), me.getDisplayName(), me.getRole(),
                mine.getId(), mine.getHouseholdId(), couple, me.getTheme(), me.getColumnOrder());
    }

    @PostMapping("/households/invites")
    @ResponseStatus(HttpStatus.CREATED)
    public HouseholdService.InviteResponse invite(@AuthenticationPrincipal Jwt jwt) {
        return households.createInvite(currentUser.account(jwt));
    }

    @PostMapping("/households/join")
    public void join(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody JoinRequest req) {
        households.join(currentUser.account(jwt), req.code());
    }

    @GetMapping("/households/claimable")
    public List<PersonDto> claimable(@AuthenticationPrincipal Jwt jwt) {
        currentUser.account(jwt); // any logged-in account may see the start persons
        return households.claimable().stream()
                .map(p -> new PersonDto(p.getId(), p.getDisplayName(), false, p.getColor()))
                .toList();
    }

    @PostMapping("/households/claim")
    public void claim(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody ClaimRequest req) {
        households.claim(currentUser.account(jwt), req.personId());
    }

    @PatchMapping("/auth/settings")
    public MeResponse settings(@AuthenticationPrincipal Jwt jwt, @RequestBody SettingsRequest req) {
        UserAccount me = currentUser.account(jwt);
        if (req.theme() != null && !THEMES.contains(req.theme())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "UNKNOWN_THEME", "unknown theme");
        }
        if (req.columnOrder() != null && !COLUMN_ORDERS.contains(req.columnOrder())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "UNKNOWN_COLUMN_ORDER", "unknown column order");
        }
        if (req.personColor() != null && !COLORS.contains(req.personColor())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "UNKNOWN_COLOR", "unknown colour");
        }
        me.changeSettings(req.theme(), req.columnOrder());
        users.save(me);
        if (req.personColor() != null) {
            Person mine = currentUser.person(me);
            mine.setColor(req.personColor());
            persons.save(mine);
        }
        return me(jwt);
    }

    @GetMapping("/admin/users")
    public List<AdminUser> users(@AuthenticationPrincipal Jwt jwt) {
        UserAccount me = currentUser.account(jwt);
        if (!"ADMIN".equals(me.getRole())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "ADMIN_ONLY", "Administrators only");
        }
        return users.findAllByOrderByEmailAsc().stream()
                .map(u -> new AdminUser(u.getId(), u.getEmail(), u.getDisplayName(), u.getRole(), u.getPersonId()))
                .toList();
    }
}
