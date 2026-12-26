package dev.ldp.api;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/runs")
class RunController {

    private final RunQueue queue;
    private final RunnerClient runner;

    RunController(RunQueue queue, RunnerClient runner) {
        this.queue = queue;
        this.runner = runner;
    }

    @PostMapping
    RunResponse run(@RequestBody RunRequest request) {
        request.validate();
        return queue.run(() -> runner.run(request));
    }
}
