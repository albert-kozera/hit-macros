package pl.hitmacros.measurement;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import pl.hitmacros.EmbeddedPostgresConfig;

// Own context (different app.test.context value) = own database, independent of AuthApiTest.
@SpringBootTest(properties = {
        "app.jwt.secret=test-secret-0123456789-abcdefghijklmnop",
        "app.test.context=measurement"})
@AutoConfigureMockMvc
@Import(EmbeddedPostgresConfig.class)
class MeasurementApiTest {

    private static final String JSON = "application/json";
    private static final String EMAIL = "claimer@test.pl";
    private static final String PASSWORD = "haslo-testowe-1";

    @Autowired
    private MockMvc mvc;

    @Autowired
    private ObjectMapper json;

    private String token;
    private String oliwiaPersonId;
    private String albertPersonId;

    /**
     * The first account registered in this database claims the start person "Oliwia".
     * Start data (30 measurements) lives in household 1, so this account sees all of it.
     */
    @BeforeEach
    void authenticate() throws Exception {
        var reg = mvc.perform(post("/api/auth/register").contentType(JSON)
                .content("{\"email\":\"" + EMAIL + "\",\"password\":\"" + PASSWORD + "\",\"displayName\":\"Claimer\"}"))
                .andReturn();
        if (reg.getResponse().getStatus() == 201) {
            token = json.readTree(reg.getResponse().getContentAsString()).get("token").asText();
            JsonNode claimable = json.readTree(mvc.perform(auth(get("/api/households/claimable")))
                    .andReturn().getResponse().getContentAsString());
            String seedOliwia = personIdNamed(claimable, "Oliwia");
            mvc.perform(auth(post("/api/households/claim").contentType(JSON)
                    .content("{\"personId\":\"" + seedOliwia + "\"}"))).andExpect(status().isOk());
        } else {
            token = json.readTree(mvc.perform(post("/api/auth/login").contentType(JSON)
                    .content("{\"email\":\"" + EMAIL + "\",\"password\":\"" + PASSWORD + "\"}"))
                    .andReturn().getResponse().getContentAsString()).get("token").asText();
        }
        JsonNode me = json.readTree(mvc.perform(auth(get("/api/auth/me"))).andReturn().getResponse().getContentAsString());
        oliwiaPersonId = personIdNamed(me.get("persons"), "Oliwia");
        albertPersonId = personIdNamed(me.get("persons"), "Albert");
    }

    @Test
    void listRequiresToken() throws Exception {
        mvc.perform(get("/api/measurements")).andExpect(status().isUnauthorized());
    }

    @Test
    void listReturnsStartDataOfTheHousehold() throws Exception {
        mvc.perform(auth(get("/api/measurements")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(30)));
    }

    @Test
    void createThenUpdateThenDelete() throws Exception {
        String created = mvc.perform(auth(post("/api/measurements").contentType(JSON)
                        .content("{\"personId\":\"" + oliwiaPersonId + "\",\"week\":90,\"weight\":66.0}")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.personName").value("Oliwia"))
                .andExpect(jsonPath("$.weight").value(66.0))
                .andReturn().getResponse().getContentAsString();
        long id = json.readTree(created).get("id").asLong();

        mvc.perform(auth(put("/api/measurements/" + id).contentType(JSON)
                        .content("{\"personId\":\"" + oliwiaPersonId + "\",\"week\":90,\"weight\":65.5,\"waist\":80.0}")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.weight").value(65.5))
                .andExpect(jsonPath("$.waist").value(80.0));

        mvc.perform(auth(delete("/api/measurements/" + id))).andExpect(status().isNoContent());
        mvc.perform(auth(delete("/api/measurements/" + id))).andExpect(status().isNotFound());
    }

    @Test
    void duplicateWeekForSamePersonIsConflict() throws Exception {
        mvc.perform(auth(post("/api/measurements").contentType(JSON)
                        .content("{\"personId\":\"" + albertPersonId + "\",\"week\":1}")))
                .andExpect(status().isConflict());
    }

    @Test
    void updateToWeekTakenByAnotherRowIsConflict() throws Exception {
        String created = mvc.perform(auth(post("/api/measurements").contentType(JSON)
                        .content("{\"personId\":\"" + albertPersonId + "\",\"week\":91}")))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long id = json.readTree(created).get("id").asLong();

        mvc.perform(auth(put("/api/measurements/" + id).contentType(JSON)
                        .content("{\"personId\":\"" + albertPersonId + "\",\"week\":1}")))
                .andExpect(status().isConflict());

        mvc.perform(auth(delete("/api/measurements/" + id))).andExpect(status().isNoContent());
    }

    @Test
    void measurementCannotChangePerson() throws Exception {
        String created = mvc.perform(auth(post("/api/measurements").contentType(JSON)
                        .content("{\"personId\":\"" + oliwiaPersonId + "\",\"week\":93}")))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long id = json.readTree(created).get("id").asLong();

        mvc.perform(auth(put("/api/measurements/" + id).contentType(JSON)
                        .content("{\"personId\":\"" + albertPersonId + "\",\"week\":93}")))
                .andExpect(status().isBadRequest());

        mvc.perform(auth(delete("/api/measurements/" + id))).andExpect(status().isNoContent());
    }

    @Test
    void unknownPersonIsNotFound() throws Exception {
        mvc.perform(auth(post("/api/measurements").contentType(JSON)
                        .content("{\"personId\":\"" + UUID.randomUUID() + "\",\"week\":5}")))
                .andExpect(status().isNotFound());
    }

    @Test
    void rejectsWeekBelowOne() throws Exception {
        mvc.perform(auth(post("/api/measurements").contentType(JSON)
                        .content("{\"personId\":\"" + oliwiaPersonId + "\",\"week\":0}")))
                .andExpect(status().isBadRequest());
    }

    @Test
    void rejectsValueWithTooManyDecimals() throws Exception {
        mvc.perform(auth(post("/api/measurements").contentType(JSON)
                        .content("{\"personId\":\"" + oliwiaPersonId + "\",\"week\":92,\"weight\":66.55}")))
                .andExpect(status().isBadRequest());
    }

    private MockHttpServletRequestBuilder auth(MockHttpServletRequestBuilder b) {
        return b.header("Authorization", "Bearer " + token);
    }

    private static String personIdNamed(JsonNode persons, String name) {
        for (JsonNode p : persons) {
            if (name.equals(p.get("displayName").asText())) {
                return p.get("id").asText();
            }
        }
        throw new IllegalStateException("no person named " + name);
    }
}
