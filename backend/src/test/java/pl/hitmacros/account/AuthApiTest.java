package pl.hitmacros.account;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.UUID;
import org.junit.jupiter.api.MethodOrderer;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestMethodOrder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import pl.hitmacros.EmbeddedPostgresConfig;

@SpringBootTest(properties = {
        "app.jwt.secret=test-secret-0123456789-abcdefghijklmnop",
        "app.test.context=auth"})
@AutoConfigureMockMvc
@Import(EmbeddedPostgresConfig.class)
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class AuthApiTest {

    private static final String JSON = "application/json";

    @Autowired
    private MockMvc mvc;

    @Autowired
    private ObjectMapper json;

    /** Pairing flow. Runs first because the first account registered here is the administrator. */
    @Test
    @Order(1)
    void singleAccountsThenPairing() throws Exception {
        String oliwia = register("oliwia-auth@test.pl", "Oliwia");
        JsonNode oliwiaMe = me(oliwia);
        org.assertj.core.api.Assertions.assertThat(oliwiaMe.get("role").asText()).isEqualTo("ADMIN");
        mvc.perform(auth(get("/api/auth/me"), oliwia))
                .andExpect(jsonPath("$.persons", hasSize(1)))
                .andExpect(jsonPath("$.persons[0].linked").value(true));

        // Duplicate e-mail, different casing.
        mvc.perform(post("/api/auth/register").contentType(JSON)
                        .content("{\"email\":\"Oliwia-Auth@test.pl\",\"password\":\"haslo-testowe-2\",\"displayName\":\"X\"}"))
                .andExpect(status().isConflict());

        String albert = register("albert-auth@test.pl", "Albert");
        JsonNode albertMe = me(albert);
        org.assertj.core.api.Assertions.assertThat(albertMe.get("role").asText()).isEqualTo("USER");
        org.assertj.core.api.Assertions.assertThat(albertMe.get("householdId").asLong())
                .isNotEqualTo(oliwiaMe.get("householdId").asLong());

        // A single account has its own, empty household: no start data leaks into it.
        mvc.perform(auth(get("/api/measurements"), albert))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));

        String code = mvc.perform(auth(post("/api/households/invites"), oliwia).contentType(JSON))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        code = json.readTree(code).get("code").asText();

        mvc.perform(auth(post("/api/households/join").contentType(JSON)
                        .content("{\"code\":\"" + code + "\"}"), albert))
                .andExpect(status().isOk());

        JsonNode pairedAlbert = me(albert);
        org.assertj.core.api.Assertions.assertThat(pairedAlbert.get("householdId").asLong())
                .isEqualTo(oliwiaMe.get("householdId").asLong());
        org.assertj.core.api.Assertions.assertThat(pairedAlbert.get("persons")).hasSize(2);

        // The couple is full: a new invite is refused and the used code no longer works.
        mvc.perform(auth(post("/api/households/invites"), oliwia).contentType(JSON))
                .andExpect(status().isConflict());
        String third = register("third-auth@test.pl", "Trzecia");
        mvc.perform(auth(post("/api/households/join").contentType(JSON)
                        .content("{\"code\":\"" + code + "\"}"), third))
                .andExpect(status().isNotFound());

        // Only administrators see the account list.
        mvc.perform(auth(get("/api/admin/users"), albert)).andExpect(status().isForbidden());
        mvc.perform(auth(get("/api/admin/users"), oliwia))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(org.hamcrest.Matchers.greaterThanOrEqualTo(3)));

        // Start persons are unclaimed, so both appear. The third account takes over Oliwia (its own
        // single-person household is empty, so nothing is lost). Then Oliwia cannot be claimed again.
        mvc.perform(auth(get("/api/households/claimable"), third))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));
        JsonNode claimable = json.readTree(mvc.perform(auth(get("/api/households/claimable"), third))
                .andReturn().getResponse().getContentAsString());
        String seedOliwia = personNamed(claimable, "Oliwia");
        mvc.perform(auth(post("/api/households/claim").contentType(JSON)
                        .content("{\"personId\":\"" + seedOliwia + "\"}"), third))
                .andExpect(status().isOk());
        JsonNode claimed = me(third);
        org.assertj.core.api.Assertions.assertThat(claimed.get("householdId").asLong()).isEqualTo(1L);
        org.assertj.core.api.Assertions.assertThat(claimed.get("personId").asText()).isEqualTo(seedOliwia);

        mvc.perform(auth(post("/api/households/claim").contentType(JSON)
                        .content("{\"personId\":\"" + seedOliwia + "\"}"), oliwia))
                .andExpect(status().isConflict()); // already has an account
    }

    @Test
    void wrongPasswordIsUnauthorized() throws Exception {
        register("login-test@test.pl", "Test");
        mvc.perform(post("/api/auth/login").contentType(JSON)
                        .content("{\"email\":\"login-test@test.pl\",\"password\":\"zle-haslo-123\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void failedLoginsLockOnlyThatAccountAndSuccessClearsCounter() throws Exception {
        register("throttle@test.pl", "Thr");
        String wrong = "{\"email\":\"throttle@test.pl\",\"password\":\"zle-haslo-999\"}";
        String right = "{\"email\":\"throttle@test.pl\",\"password\":\"haslo-testowe-2\"}";
        // 4 failures, then a success: counter is cleared, so 4 more failures are still allowed.
        for (int i = 0; i < 4; i++) {
            mvc.perform(post("/api/auth/login").contentType(JSON).content(wrong)).andExpect(status().isUnauthorized());
        }
        mvc.perform(post("/api/auth/login").contentType(JSON).content(right)).andExpect(status().isOk());
        for (int i = 0; i < 5; i++) {
            mvc.perform(post("/api/auth/login").contentType(JSON).content(wrong)).andExpect(status().isUnauthorized());
        }
        // Now locked: even the right password is refused, with a coded error.
        mvc.perform(post("/api/auth/login").contentType(JSON).content(right))
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.code").value("TOO_MANY_ATTEMPTS"));
        // Other accounts are unaffected (no global lock).
        register("other-throttle@test.pl", "Other");
        mvc.perform(post("/api/auth/login").contentType(JSON)
                        .content("{\"email\":\"other-throttle@test.pl\",\"password\":\"haslo-testowe-2\"}"))
                .andExpect(status().isOk());
    }

    @Test
    void meWithoutTokenIsUnauthorized() throws Exception {
        mvc.perform(get("/api/auth/me")).andExpect(status().isUnauthorized());
    }

    @Test
    void shortPasswordIsRejected() throws Exception {
        mvc.perform(post("/api/auth/register").contentType(JSON)
                        .content("{\"email\":\"krotkie@test.pl\",\"password\":\"abc\",\"displayName\":\"K\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void newAccountHasOwnUuidAndPerson() throws Exception {
        String token = register("uuid-test@test.pl", "Ula");
        JsonNode me = me(token);
        UUID.fromString(me.get("id").asText());       // throws if not a UUID
        UUID.fromString(me.get("personId").asText());
        org.assertj.core.api.Assertions.assertThat(me.get("persons")).hasSize(1);
        org.assertj.core.api.Assertions.assertThat(me.get("persons").get(0).get("displayName").asText()).isEqualTo("Ula");
    }

    @Test
    void settingsAreStoredAndValidated() throws Exception {
        String token = register("settings-test@test.pl", "Settings");
        mvc.perform(auth(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch("/api/auth/settings")
                        .contentType(JSON).content("{\"theme\":\"dark\",\"columnOrder\":\"OWN_RIGHT\",\"personColor\":\"pink\"}"), token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.theme").value("dark"))
                .andExpect(jsonPath("$.columnOrder").value("OWN_RIGHT"))
                .andExpect(jsonPath("$.persons[?(@.linked==true)].color").value(hasSize(1)));
        mvc.perform(auth(get("/api/auth/me"), token))
                .andExpect(jsonPath("$.theme").value("dark"))
                .andExpect(jsonPath("$.persons[0].color").value("pink"));
        mvc.perform(auth(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch("/api/auth/settings")
                        .contentType(JSON).content("{\"theme\":\"neon\"}"), token))
                .andExpect(status().isBadRequest());
    }

    private String register(String email, String name) throws Exception {
        String body = "{\"email\":\"" + email + "\",\"password\":\"haslo-testowe-2\",\"displayName\":\"" + name + "\"}";
        String response = mvc.perform(post("/api/auth/register").contentType(JSON).content(body))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return json.readTree(response).get("token").asText();
    }

    private JsonNode me(String token) throws Exception {
        return json.readTree(mvc.perform(auth(get("/api/auth/me"), token)).andReturn().getResponse().getContentAsString());
    }

    private static String personNamed(JsonNode list, String name) {
        for (JsonNode p : list) {
            if (name.equals(p.get("displayName").asText())) {
                return p.get("id").asText();
            }
        }
        throw new IllegalStateException("no person named " + name);
    }

    private static MockHttpServletRequestBuilder auth(MockHttpServletRequestBuilder b, String token) {
        return b.header("Authorization", "Bearer " + token);
    }
}
