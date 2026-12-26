package dev.ldp.runner;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;

class SandboxCommandTest {

    private final List<String> command = SandboxCommand.run(TestSettings.defaults(), "ldp-run-1");

    @Test
    void appliesEverySandboxRule() {
        assertThat(command)
            .containsSequence("--network", "none")
            .containsSequence("--cap-drop", "ALL")
            .containsSequence("--security-opt", "no-new-privileges")
            .containsSequence("--memory", "512m")
            .containsSequence("--memory-swap", "512m")
            .containsSequence("--cpus", "1")
            .containsSequence("--pids-limit", "128")
            .containsSequence("--pull", "never")
            .containsSequence("--log-driver", "none")
            .contains("--read-only", "--rm", "--interactive")
            .contains("/tmp:rw,noexec,nosuid,nodev,size=32m,mode=1777");
    }

    @Test
    void neverMountsHostFoldersOrPassesEnvironmentVariables() {
        assertThat(command).doesNotContain("-v", "--volume", "--mount", "-e", "--env", "--env-file", "--privileged");
    }

    @Test
    void endsWithTheImageSoNothingCanBeAppendedAsAnArgument() {
        assertThat(command).last().isEqualTo("ldp-sandbox:local");
    }
}
