package pl.hitmacros.account;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class AccountController {

    private final AuthService auth;
    private final HouseholdService households;
    private final CurrentUser currentUser;
    private final UserAccountRepository users;

    public AccountController(AuthService auth, HouseholdService households, CurrentUser currentUser,
                             UserAccountRepository users) {
        this.auth = auth;
        this.households = households;
        this.currentUser = currentUser;
        this.users = users;
    }

    public record RegisterRequest(
            @NotBlank @Email @Size(max = 255) String email,
            @NotBlank @Size(min = 8, max = 72, message = "hasło: od 8 do 72 znaków") String password,
            @NotBlank @Size(max = 40) String displayName) {
    }

    public record LoginRequest(@NotBlank String email, @NotBlank String password) {
    }

    public record JoinRequest(@NotBlank @Size(max = 16) String code) {
    }

    public record MeResponse(Long id, String email, String displayName, String role,
                             Long householdId, List<Member> members) {
    }

    public record Member(Long id, String displayName) {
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
        List<Member> members = me.getHouseholdId() == null ? List.of()
                : households.members(me).stream().map(m -> new Member(m.getId(), m.getDisplayName())).toList();
        return new MeResponse(me.getId(), me.getEmail(), me.getDisplayName(), me.getRole(),
                me.getHouseholdId(), members);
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

    public record AdminUser(Long id, String email, String displayName, String role, Long householdId) {
    }

    @GetMapping("/admin/users")
    public List<AdminUser> users(@AuthenticationPrincipal Jwt jwt) {
        UserAccount me = currentUser.account(jwt);
        if (!"ADMIN".equals(me.getRole())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Tylko administrator");
        }
        return users.findAll().stream()
                .map(u -> new AdminUser(u.getId(), u.getEmail(), u.getDisplayName(), u.getRole(),
                        u.getHouseholdId()))
                .toList();
    }
}
