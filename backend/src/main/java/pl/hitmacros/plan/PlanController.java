package pl.hitmacros.plan;

import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import pl.hitmacros.account.CurrentUser;
import pl.hitmacros.plan.PlanDtos.DayDetail;
import pl.hitmacros.plan.PlanDtos.DayInfo;
import pl.hitmacros.plan.PlanDtos.ShoppingList;

@RestController
@RequestMapping("/api/plan")
public class PlanController {

    private final PlanService plan;
    private final CurrentUser currentUser;

    public PlanController(PlanService plan, CurrentUser currentUser) {
        this.plan = plan;
        this.currentUser = currentUser;
    }

    @GetMapping("/days")
    public List<DayInfo> days(@AuthenticationPrincipal Jwt jwt) {
        return plan.days(currentUser.householdId(jwt));
    }

    @GetMapping("/days/{day}")
    public DayDetail day(@AuthenticationPrincipal Jwt jwt, @PathVariable int day) {
        return plan.day(currentUser.householdId(jwt), day);
    }

    @GetMapping("/days/{day}/shopping")
    public ShoppingList shopping(@AuthenticationPrincipal Jwt jwt, @PathVariable int day,
                                 @RequestParam(defaultValue = "1") int multiplier) {
        return plan.shopping(currentUser.householdId(jwt), day, multiplier);
    }
}
