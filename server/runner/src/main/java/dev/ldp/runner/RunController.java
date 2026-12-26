package dev.ldp.runner;

import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/internal/runs")
class RunController {

    private static final Logger log = LoggerFactory.getLogger(RunController.class);

    private final SandboxRunner runner;

    RunController(SandboxRunner runner) {
        this.runner = runner;
    }

    record RunRequest(List<SourceFile> files) {
    }

    @PostMapping
    RunResult run(@RequestBody RunRequest request) {
        return runner.run(request.files());
    }

    @ExceptionHandler
    ProblemDetail sandboxFailed(SandboxException e) {
        log.error("Sandbox failure: {}", e.getMessage());
        return ProblemDetail.forStatusAndDetail(HttpStatus.SERVICE_UNAVAILABLE, "The sandbox is unavailable");
    }
}
