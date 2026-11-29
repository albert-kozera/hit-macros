package pl.hitmacros.account;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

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

    /**
     * Cały przepływ w jednym teście, bo zależy od kolejności: pierwsze konto dostaje
     * gospodarstwo pierwszej pary (ADMIN), drugie łączy się kodem, a pełna para nie przyjmuje kolejnych.
     */
    @Test
    @Order(1) // musi biec pierwszy: pierwsze konto w bazie dostaje gospodarstwo pierwszej pary
    void pairingFlow() throws Exception {
        String oliwia = register("oliwia-auth@test.pl", "Oliwia");
        mvc.perform(auth(get("/api/auth/me"), oliwia))
                .andExpect(jsonPath("$.role").value("ADMIN"))
                .andExpect(jsonPath("$.householdId").value(1))
                .andExpect(jsonPath("$.members", hasSize(1)));

        mvc.perform(post("/api/auth/register").contentType(JSON)
                        .content("{\"email\":\"Oliwia-Auth@test.pl\",\"password\":\"haslo-testowe-2\",\"displayName\":\"X\"}"))
                .andExpect(status().isConflict());

        String albert = register("albert-auth@test.pl", "Albert");
        mvc.perform(auth(get("/api/auth/me"), albert))
                .andExpect(jsonPath("$.role").value("USER"))
                .andExpect(jsonPath("$.householdId").value(not(1)));

        // Albert ma własne, puste gospodarstwo: widzi zero pomiarów, a nie dane Oliwii.
        mvc.perform(auth(get("/api/measurements"), albert))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));

        String code = mvc.perform(auth(post("/api/households/invites"), oliwia).contentType(JSON))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString()
                .replaceAll(".*\"code\":\"([^\"]+)\".*", "$1");

        mvc.perform(auth(post("/api/households/join").contentType(JSON)
                        .content("{\"code\":\"" + code + "\"}"), albert))
                .andExpect(status().isOk());

        mvc.perform(auth(get("/api/auth/me"), albert))
                .andExpect(jsonPath("$.householdId").value(1))
                .andExpect(jsonPath("$.members", hasSize(2)));
        mvc.perform(auth(get("/api/measurements"), albert)).andExpect(status().isOk());

        // Para jest pełna: nowe zaproszenie odpada, a zużyty kod nie działa.
        mvc.perform(auth(post("/api/households/invites"), oliwia).contentType(JSON))
                .andExpect(status().isConflict());
        String third = register("third-auth@test.pl", "Trzecia");
        mvc.perform(auth(post("/api/households/join").contentType(JSON)
                        .content("{\"code\":\"" + code + "\"}"), third))
                .andExpect(status().isNotFound());

        // Zwykły użytkownik nie widzi panelu admina.
        mvc.perform(auth(get("/api/admin/users"), albert)).andExpect(status().isForbidden());
        mvc.perform(auth(get("/api/admin/users"), oliwia))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(greaterThanOrEqualTo(3)));
    }

    @Test
    void wrongPasswordIsUnauthorized() throws Exception {
        register("login-test@test.pl", "Test");
        mvc.perform(post("/api/auth/login").contentType(JSON)
                        .content("{\"email\":\"login-test@test.pl\",\"password\":\"zle-haslo-123\"}"))
                .andExpect(status().isUnauthorized());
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

    private String register(String email, String name) throws Exception {
        String body = "{\"email\":\"" + email + "\",\"password\":\"haslo-testowe-2\",\"displayName\":\"" + name + "\"}";
        return mvc.perform(post("/api/auth/register").contentType(JSON).content(body))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString()
                .replaceAll(".*\"token\":\"([^\"]+)\".*", "$1");
    }

    private static MockHttpServletRequestBuilder auth(MockHttpServletRequestBuilder b, String token) {
        return b.header("Authorization", "Bearer " + token);
    }
}
