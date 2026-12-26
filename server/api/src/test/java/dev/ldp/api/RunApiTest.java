package dev.ldp.api;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.stream.IntStream;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

@SpringBootTest
@AutoConfigureMockMvc
@ExtendWith(OutputCaptureExtension.class)
class RunApiTest {

    private static final FakeRunner RUNNER = startRunner();

    @Autowired
    MockMvc mvc;

    @DynamicPropertySource
    static void runnerUrl(DynamicPropertyRegistry registry) {
        registry.add("runner.url", RUNNER::url);
    }

    @AfterAll
    static void stopRunner() {
        RUNNER.close();
    }

    @BeforeEach
    void resetRunner() {
        RUNNER.status = 200;
        RUNNER.body = FakeRunner.SUCCESS;
        RUNNER.lastRequest = null;
    }

    @Test
    void returnsTheRunResult() throws Exception {
        submit(file("Main.java", "class Main { }"))
            .andExpect(status().isOk())
            .andExpect(content().json(FakeRunner.SUCCESS));

        assertThat(RUNNER.lastRequest).contains("Main.java", "class Main { }");
    }

    @Test
    void returnsOkWithNullExitCodeWhenLearnerCodeTimesOut() throws Exception {
        RUNNER.body = """
            {"status":"TIMEOUT","stdout":"","stderr":"","exitCode":null,"durationMs":10000,"truncated":false}""";

        submit(file("Main.java", ""))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("TIMEOUT"))
            .andExpect(jsonPath("$.exitCode").isEmpty());
    }

    @Test
    void explainsAnInvalidSubmissionWithoutCallingTheRunner() throws Exception {
        submit(file("Order.java", ""))
            .andExpect(status().isBadRequest())
            .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON))
            .andExpect(jsonPath("$.detail").value("Main.java is missing"));

        assertThat(RUNNER.lastRequest).isNull();
    }

    @Test
    void rejectsMalformedJson() throws Exception {
        mvc.perform(post("/api/runs").contentType(MediaType.APPLICATION_JSON).content("{\"files\":"))
            .andExpect(status().isBadRequest())
            .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON));
    }

    @Test
    void rejectsTooMuchCode() throws Exception {
        submit(file("Main.java", "x".repeat(65_537)))
            .andExpect(status().isContentTooLarge())
            .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON));
    }

    @Test
    void reportsAFailingRunnerAsUnavailable() throws Exception {
        RUNNER.status = 500;
        RUNNER.body = "{}";

        submit(file("Main.java", ""))
            .andExpect(status().isServiceUnavailable())
            .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON));
    }

    @Test
    void neverSendsMoreThanTwoRunsToTheRunnerAndRefusesTheThirteenth() throws Exception {
        RUNNER.delayMs = 300;
        RUNNER.mostActive.set(0);
        try (var threads = Executors.newFixedThreadPool(13)) {
            List<Future<Integer>> responses = IntStream.range(0, 13).mapToObj(i -> threads.submit(() ->
                submit(file("Main.java", "")).andReturn().getResponse().getStatus())).toList();
            List<Integer> statuses = new ArrayList<>();
            for (Future<Integer> response : responses) {
                statuses.add(response.get());
            }

            assertThat(statuses).filteredOn(code -> code == 200).hasSize(12);
            assertThat(statuses).filteredOn(code -> code == 503).hasSize(1);
            assertThat(RUNNER.mostActive.get()).isEqualTo(2);
        } finally {
            RUNNER.delayMs = 0;
        }
    }

    @Test
    void reportsBothServicesAsUp() throws Exception {
        RUNNER.body = "{\"status\":\"UP\"}";

        mvc.perform(get("/api/health"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("UP"))
            .andExpect(jsonPath("$.runner").value("UP"));
    }

    @Test
    void reportsAnUnhealthyRunner() throws Exception {
        RUNNER.status = 503;

        mvc.perform(get("/api/health"))
            .andExpect(status().isServiceUnavailable())
            .andExpect(jsonPath("$.status").value("DOWN"))
            .andExpect(jsonPath("$.runner").value("DOWN"));
    }

    @Test
    void neverLogsSubmittedCode(CapturedOutput output) throws Exception {
        submit(file("Main.java", "SECRET_MARKER"));
        submit(file("Order.java", "SECRET_MARKER"));
        mvc.perform(post("/api/runs").contentType(MediaType.APPLICATION_JSON).content("SECRET_MARKER"));
        RUNNER.status = 500;
        submit(file("Main.java", "SECRET_MARKER"));

        assertThat(output.getAll()).doesNotContain("SECRET_MARKER");
    }

    private ResultActions submit(String file) throws Exception {
        return mvc.perform(post("/api/runs").contentType(MediaType.APPLICATION_JSON)
            .content("{\"files\":[" + file + "]}"));
    }

    private static String file(String name, String content) {
        return "{\"name\":\"" + name + "\",\"content\":\"" + content + "\"}";
    }

    private static FakeRunner startRunner() {
        try {
            return new FakeRunner();
        } catch (java.io.IOException e) {
            throw new java.io.UncheckedIOException(e);
        }
    }
}
