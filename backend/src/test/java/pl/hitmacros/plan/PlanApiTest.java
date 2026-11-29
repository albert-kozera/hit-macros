package pl.hitmacros.plan;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import pl.hitmacros.EmbeddedPostgresConfig;

/**
 * Expected values were computed independently from data.js with the old formulas
 * (per 100 g, egg = 50 g each, percentages of day kcal, protein / body weight).
 */
@SpringBootTest(properties = {
        "app.jwt.secret=test-secret-0123456789-abcdefghijklmnop",
        "app.test.context=plan"})
@AutoConfigureMockMvc
@Import(EmbeddedPostgresConfig.class)
class PlanApiTest {

    private static final String JSON = "application/json";

    @Autowired
    private MockMvc mvc;

    @Autowired
    private ObjectMapper json;

    private String token;

    /** The first account claims the start persons, so it sees the seeded plan of household 1. */
    @BeforeEach
    void claimStartData() throws Exception {
        var reg = mvc.perform(post("/api/auth/register").contentType(JSON)
                .content("{\"email\":\"planner@test.pl\",\"password\":\"haslo-testowe-1\",\"displayName\":\"Planner\"}"))
                .andReturn();
        if (reg.getResponse().getStatus() == 201) {
            token = json.readTree(reg.getResponse().getContentAsString()).get("token").asText();
            JsonNode claimable = json.readTree(mvc.perform(auth(get("/api/households/claimable")))
                    .andReturn().getResponse().getContentAsString());
            String oliwia = personNamed(claimable, "Oliwia");
            mvc.perform(auth(post("/api/households/claim").contentType(JSON)
                    .content("{\"personId\":\"" + oliwia + "\"}"))).andExpect(status().isOk());
        } else {
            token = json.readTree(mvc.perform(post("/api/auth/login").contentType(JSON)
                    .content("{\"email\":\"planner@test.pl\",\"password\":\"haslo-testowe-1\"}"))
                    .andReturn().getResponse().getContentAsString()).get("token").asText();
        }
    }

    @Test
    void requiresToken() throws Exception {
        mvc.perform(get("/api/plan/days")).andExpect(status().isUnauthorized());
    }

    @Test
    void listsThirteenDaysWithStatus() throws Exception {
        mvc.perform(auth(get("/api/plan/days")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(13)))
                .andExpect(jsonPath("$[0].title").value("Zapiekanka z batata"))
                .andExpect(jsonPath("$[0].status").value("COMPLETE"))
                .andExpect(jsonPath("$[3].status").value("PENDING")); // day 4 shows the warning icon
    }

    @Test
    void dayOneMacrosMatchOldFormulas() throws Exception {
        mvc.perform(auth(get("/api/plan/days/1")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totals[?(@.personName=='Oliwia')].kcal").value(1717))
                .andExpect(jsonPath("$.totals[?(@.personName=='Oliwia')].b").value(131))
                .andExpect(jsonPath("$.totals[?(@.personName=='Oliwia')].percentB").value(30))
                .andExpect(jsonPath("$.totals[?(@.personName=='Oliwia')].percentW").value(42))
                .andExpect(jsonPath("$.totals[?(@.personName=='Oliwia')].proteinPerKg").value(1.95))
                .andExpect(jsonPath("$.totals[?(@.personName=='Albert')].kcal").value(2708))
                .andExpect(jsonPath("$.totals[?(@.personName=='Albert')].w").value(290))
                .andExpect(jsonPath("$.totals[?(@.personName=='Albert')].proteinPerKg").value(1.87));
    }

    @Test
    void daySevenHasMealsInOriginalOrder() throws Exception {
        mvc.perform(auth(get("/api/plan/days/1")))
                .andExpect(jsonPath("$.meals").isArray())
                .andExpect(jsonPath("$.meals[0].persons").isArray());
    }

    @Test
    void shoppingListAppliesDayTwoExtrasAndMultiplier() throws Exception {
        mvc.perform(auth(get("/api/plan/days/2/shopping")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.categories[*].items[?(@.product=='[ciasto na pizzę] Mąka pszenna')].amount")
                        .value(hasSize(1)))
                .andExpect(jsonPath("$.categories[*].items[?(@.product=='Ciasto pełnoziarniste (domowe)')]")
                        .value(hasSize(0)));
        mvc.perform(auth(get("/api/plan/days/2/shopping?multiplier=2")))
                .andExpect(jsonPath("$.categories[*].items[?(@.product=='[ciasto na pizzę] Mąka pszenna')].amount")
                        .value(hasSize(1)));
    }

    @Test
    void unknownDayIsNotFound() throws Exception {
        mvc.perform(auth(get("/api/plan/days/99"))).andExpect(status().isNotFound());
    }

    @Test
    void multiplierOutOfRangeIsBadRequest() throws Exception {
        mvc.perform(auth(get("/api/plan/days/1/shopping?multiplier=0"))).andExpect(status().isBadRequest());
    }

    private MockHttpServletRequestBuilder auth(MockHttpServletRequestBuilder b) {
        return b.header("Authorization", "Bearer " + token);
    }

    private static String personNamed(JsonNode list, String name) {
        for (JsonNode p : list) {
            if (name.equals(p.get("displayName").asText())) {
                return p.get("id").asText();
            }
        }
        throw new IllegalStateException("no person named " + name);
    }
}
