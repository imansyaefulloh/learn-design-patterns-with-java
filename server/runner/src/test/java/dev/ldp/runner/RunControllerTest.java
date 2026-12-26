package dev.ldp.runner;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(RunController.class)
class RunControllerTest {

    @Autowired
    MockMvc mvc;

    @MockitoBean
    SandboxRunner runner;

    @Test
    void returnsTheResultAsJson() throws Exception {
        when(runner.run(any())).thenReturn(new RunResult(RunStatus.SUCCESS, "hi\n", "", 0, 900, false));

        mvc.perform(post("/internal/runs").contentType(MediaType.APPLICATION_JSON)
                .content("{\"files\":[{\"name\":\"Main.java\",\"content\":\"\"}]}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("SUCCESS"))
            .andExpect(jsonPath("$.stdout").value("hi\n"))
            .andExpect(jsonPath("$.durationMs").value(900));
    }

    @Test
    void rejectsUnsafeFileNames() throws Exception {
        mvc.perform(post("/internal/runs").contentType(MediaType.APPLICATION_JSON)
                .content("{\"files\":[{\"name\":\"../Main.java\",\"content\":\"\"}]}"))
            .andExpect(status().isBadRequest());
    }

    @Test
    void reportsASandboxFailureAsServiceUnavailable() throws Exception {
        when(runner.run(any())).thenThrow(new SandboxException("image missing"));

        mvc.perform(post("/internal/runs").contentType(MediaType.APPLICATION_JSON)
                .content("{\"files\":[{\"name\":\"Main.java\",\"content\":\"\"}]}"))
            .andExpect(status().isServiceUnavailable());
    }
}
