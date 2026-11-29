package pl.hitmacros.account;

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
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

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

    public record PersonDto(UUID id, String displayName, boolean linked) {
    }

    public record MeResponse(UUID id, String email, String displayName, String role,
                             UUID personId, Long householdId, List<PersonDto> persons) {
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
                .map(p -> new PersonDto(p.getId(), p.getDisplayName(), users.findByPersonId(p.getId()).isPresent()))
                .toList();
        return new MeResponse(me.getId(), me.getEmail(), me.getDisplayName(), me.getRole(),
                mine.getId(), mine.getHouseholdId(), couple);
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
                .map(p -> new PersonDto(p.getId(), p.getDisplayName(), false))
                .toList();
    }

    @PostMapping("/households/claim")
    public void claim(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody ClaimRequest req) {
        households.claim(currentUser.account(jwt), req.personId());
    }

    @GetMapping("/admin/users")
    public List<AdminUser> users(@AuthenticationPrincipal Jwt jwt) {
        UserAccount me = currentUser.account(jwt);
        if (!"ADMIN".equals(me.getRole())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Administrators only");
        }
        return users.findAllByOrderByEmailAsc().stream()
                .map(u -> new AdminUser(u.getId(), u.getEmail(), u.getDisplayName(), u.getRole(), u.getPersonId()))
                .toList();
    }
}
