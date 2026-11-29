package pl.hitmacros.measurement;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;
import pl.hitmacros.EmbeddedPostgresConfig;

@SpringBootTest
@AutoConfigureMockMvc
@Import(EmbeddedPostgresConfig.class)
class MeasurementApiTest {

    private static final String JSON = "application/json";

    @Autowired
    private MockMvc mvc;

    @Test
    void listReturnsSeedFromMeasurementsJson() throws Exception {
        mvc.perform(get("/api/measurements"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(30)));
    }

    @Test
    void createThenUpdateThenDelete() throws Exception {
        String created = mvc.perform(post("/api/measurements").contentType(JSON)
                        .content("{\"person\":\"Oliwia\",\"week\":90,\"weight\":66.0}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.weight").value(66.0))
                .andReturn().getResponse().getContentAsString();
        long id = Long.parseLong(created.replaceAll(".*\"id\":(\\d+).*", "$1"));

        mvc.perform(put("/api/measurements/" + id).contentType(JSON)
                        .content("{\"person\":\"Oliwia\",\"week\":90,\"weight\":65.5,\"waist\":80.0}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.weight").value(65.5))
                .andExpect(jsonPath("$.waist").value(80.0));

        mvc.perform(delete("/api/measurements/" + id)).andExpect(status().isNoContent());
        mvc.perform(delete("/api/measurements/" + id)).andExpect(status().isNotFound());
    }

    @Test
    void duplicateWeekForSamePersonIsConflict() throws Exception {
        mvc.perform(post("/api/measurements").contentType(JSON)
                        .content("{\"person\":\"Albert\",\"week\":1}"))
                .andExpect(status().isConflict());
    }

    @Test
    void updateToWeekTakenByAnotherRowIsConflict() throws Exception {
        String created = mvc.perform(post("/api/measurements").contentType(JSON)
                        .content("{\"person\":\"Albert\",\"week\":91}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long id = Long.parseLong(created.replaceAll(".*\"id\":(\\d+).*", "$1"));

        mvc.perform(put("/api/measurements/" + id).contentType(JSON)
                        .content("{\"person\":\"Albert\",\"week\":1}"))
                .andExpect(status().isConflict());

        mvc.perform(delete("/api/measurements/" + id)).andExpect(status().isNoContent());
    }

    @Test
    void rejectsUnknownPersonAndWeekBelowOne() throws Exception {
        mvc.perform(post("/api/measurements").contentType(JSON)
                        .content("{\"person\":\"Ktos\",\"week\":5}"))
                .andExpect(status().isBadRequest());
        mvc.perform(post("/api/measurements").contentType(JSON)
                        .content("{\"person\":\"Oliwia\",\"week\":0}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void rejectsValueWithTooManyDecimals() throws Exception {
        mvc.perform(post("/api/measurements").contentType(JSON)
                        .content("{\"person\":\"Oliwia\",\"week\":92,\"weight\":66.55}"))
                .andExpect(status().isBadRequest());
    }
}
