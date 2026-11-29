package pl.hitmacros.measurement;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import pl.hitmacros.account.CurrentUser;

@RestController
@RequestMapping("/api/measurements")
public class MeasurementController {

    private final MeasurementService service;
    private final CurrentUser currentUser;

    public MeasurementController(MeasurementService service, CurrentUser currentUser) {
        this.service = service;
        this.currentUser = currentUser;
    }

    @GetMapping
    public List<MeasurementResponse> list(@AuthenticationPrincipal Jwt jwt) {
        return service.list(currentUser.householdId(jwt));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MeasurementResponse create(@AuthenticationPrincipal Jwt jwt,
                                      @Valid @RequestBody MeasurementRequest request) {
        return service.create(currentUser.householdId(jwt), request);
    }

    @PutMapping("/{id}")
    public MeasurementResponse update(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id,
                                      @Valid @RequestBody MeasurementRequest request) {
        return service.update(currentUser.householdId(jwt), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        service.delete(currentUser.householdId(jwt), id);
    }
}
