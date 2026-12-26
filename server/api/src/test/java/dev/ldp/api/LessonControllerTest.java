package dev.ldp.api;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.file.Path;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class LessonControllerTest {

    @TempDir
    Path folder;

    MockMvc mvc;

    @BeforeEach
    void startWithEmptyCounts() {
        mvc = MockMvcBuilders.standaloneSetup(
            new LessonController(new LessonCounts(new CountProperties(folder)))).build();
    }

    @Test
    void addsUpFinishedLessons() throws Exception {
        mvc.perform(post("/api/lessons/strategy/done")).andExpect(status().isNoContent());
        mvc.perform(post("/api/lessons/strategy/done")).andExpect(status().isNoContent());
        mvc.perform(post("/api/lessons/factory-method/done")).andExpect(status().isNoContent());

        mvc.perform(get("/api/lessons/done"))
            .andExpect(status().isOk())
            .andExpect(content().json("{\"total\":3,\"lessons\":{\"strategy\":2,\"factory-method\":1}}"));
    }

    @ParameterizedTest
    @ValueSource(strings = {"unknown", "Strategy", "strategy=1"})
    void refusesUnknownLessonsSoTheFileCannotBeFilledWithJunk(String slug) throws Exception {
        mvc.perform(post("/api/lessons/{slug}/done", slug)).andExpect(status().isNotFound());

        mvc.perform(get("/api/lessons/done")).andExpect(content().json("{\"total\":0,\"lessons\":{}}"));
    }
}
