package pl.hitmacros.measurement;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import pl.hitmacros.EmbeddedPostgresConfig;

// Osobny kontekst (inna wartość app.test.context) = osobna baza, więc testy są niezależne od AuthApiTest.
@SpringBootTest(properties = {
        "app.jwt.secret=test-secret-0123456789-abcdefghijklmnop",
        "app.test.context=measurement"})
@AutoConfigureMockMvc
@Import(EmbeddedPostgresConfig.class)
class MeasurementApiTest {

    private static final String JSON = "application/json";

    @Autowired
    private MockMvc mvc;

    private String token;

    /** Pierwsze konto w tej bazie przejmuje gospodarstwo pierwszej pary (z seedem pomiarów). */
    @BeforeEach
    void authenticate() throws Exception {
        String body = "{\"email\":\"oliwia@test.pl\",\"password\":\"haslo-testowe-1\",\"displayName\":\"Oliwia\"}";
        var reg = mvc.perform(post("/api/auth/register").contentType(JSON).content(body)).andReturn();
        if (reg.getResponse().getStatus() == 201) {
            token = extractToken(reg.getResponse().getContentAsString());
        } else {
            token = extractToken(mvc.perform(post("/api/auth/login").contentType(JSON)
                    .content("{\"email\":\"oliwia@test.pl\",\"password\":\"haslo-testowe-1\"}"))
                    .andReturn().getResponse().getContentAsString());
        }
    }

    @Test
    void listRequiresToken() throws Exception {
        mvc.perform(get("/api/measurements")).andExpect(status().isUnauthorized());
    }

    @Test
    void listReturnsSeedFromMeasurementsJson() throws Exception {
        mvc.perform(auth(get("/api/measurements")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(30)));
    }

    @Test
    void createThenUpdateThenDelete() throws Exception {
        String created = mvc.perform(auth(post("/api/measurements").contentType(JSON)
                        .content("{\"person\":\"Oliwia\",\"week\":90,\"weight\":66.0}")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.weight").value(66.0))
                .andReturn().getResponse().getContentAsString();
        long id = Long.parseLong(created.replaceAll(".*\"id\":(\\d+).*", "$1"));

        mvc.perform(auth(put("/api/measurements/" + id).contentType(JSON)
                        .content("{\"person\":\"Oliwia\",\"week\":90,\"weight\":65.5,\"waist\":80.0}")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.weight").value(65.5))
                .andExpect(jsonPath("$.waist").value(80.0));

        mvc.perform(auth(delete("/api/measurements/" + id))).andExpect(status().isNoContent());
        mvc.perform(auth(delete("/api/measurements/" + id))).andExpect(status().isNotFound());
    }

    @Test
    void duplicateWeekForSamePersonIsConflict() throws Exception {
        mvc.perform(auth(post("/api/measurements").contentType(JSON)
                        .content("{\"person\":\"Albert\",\"week\":1}")))
                .andExpect(status().isConflict());
    }

    @Test
    void updateToWeekTakenByAnotherRowIsConflict() throws Exception {
        String created = mvc.perform(auth(post("/api/measurements").contentType(JSON)
                        .content("{\"person\":\"Albert\",\"week\":91}")))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long id = Long.parseLong(created.replaceAll(".*\"id\":(\\d+).*", "$1"));

        mvc.perform(auth(put("/api/measurements/" + id).contentType(JSON)
                        .content("{\"person\":\"Albert\",\"week\":1}")))
                .andExpect(status().isConflict());

        mvc.perform(auth(delete("/api/measurements/" + id))).andExpect(status().isNoContent());
    }

    @Test
    void rejectsUnknownPersonAndWeekBelowOne() throws Exception {
        mvc.perform(auth(post("/api/measurements").contentType(JSON)
                        .content("{\"person\":\"Ktos\",\"week\":5}")))
                .andExpect(status().isBadRequest());
        mvc.perform(auth(post("/api/measurements").contentType(JSON)
                        .content("{\"person\":\"Oliwia\",\"week\":0}")))
                .andExpect(status().isBadRequest());
    }

    @Test
    void rejectsValueWithTooManyDecimals() throws Exception {
        mvc.perform(auth(post("/api/measurements").contentType(JSON)
                        .content("{\"person\":\"Oliwia\",\"week\":92,\"weight\":66.55}")))
                .andExpect(status().isBadRequest());
    }

    private MockHttpServletRequestBuilder auth(MockHttpServletRequestBuilder b) {
        return b.header("Authorization", "Bearer " + token);
    }

    static String extractToken(String json) {
        return json.replaceAll(".*\"token\":\"([^\"]+)\".*", "$1");
    }
}
