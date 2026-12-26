package dev.ldp.runner;

import jakarta.annotation.PostConstruct;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Component;

/** Stops the runner from starting without gVisor where it is required. */
@Component
class RuntimeCheck {

    private static final String GVISOR = "runsc";

    private final SandboxProperties settings;

    RuntimeCheck(SandboxProperties settings) {
        this.settings = settings;
    }

    @PostConstruct
    void verify() {
        if (settings.requireGvisor()) {
            String installed = Docker.run(List.of("docker", "info", "--format",
                "{{range $name, $_ := .Runtimes}}{{$name}} {{end}}"));
            verify(true, settings.runtime(), Set.of(installed.strip().split(" ")));
        }
    }

    static void verify(boolean requireGvisor, String runtime, Set<String> installed) {
        if (!requireGvisor) {
            return;
        }
        if (!GVISOR.equals(runtime)) {
            throw new IllegalStateException("gVisor is required. Set SANDBOX_RUNTIME=runsc, not " + runtime);
        }
        if (!installed.contains(GVISOR)) {
            throw new IllegalStateException("gVisor is required but runsc is not installed in Docker");
        }
    }
}
