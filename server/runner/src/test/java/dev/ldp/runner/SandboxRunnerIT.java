package dev.ldp.runner;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;

class SandboxRunnerIT {

    private final SandboxRunner runner = new SandboxRunner(TestSettings.defaults());

    @Test
    void runsSeveralFilesAndReturnsTheirOutput() {
        RunResult result = runner.run(List.of(
            new SourceFile("Main.java", """
                public class Main {
                    public static void main(String[] args) {
                        System.out.println(new Greeter().greet("Ana"));
                        System.err.println("careful");
                    }
                }"""),
            new SourceFile("Greeter.java", "class Greeter { String greet(String n) { return \"Hello, \" + n + \" é\"; } }")));

        assertThat(result.status()).isEqualTo(RunStatus.SUCCESS);
        assertThat(result.stdout()).isEqualTo("Hello, Ana é\n");
        assertThat(result.stderr()).isEqualTo("careful\n");
        assertThat(result.exitCode()).isZero();
        assertThat(result.durationMs()).isPositive();
        assertThat(result.truncated()).isFalse();
    }

    @Test
    void reportsCompileErrorsWithFileAndLine() {
        RunResult result = runner.run(main("int x = \"no\";"));

        assertThat(result.status()).isEqualTo(RunStatus.COMPILE_ERROR);
        assertThat(result.stderr()).startsWith("Main.java:1: error: incompatible types");
        assertThat(result.stdout()).isEmpty();
    }

    @Test
    void reportsUncaughtExceptionsWithoutTheInternalMarker() {
        RunResult result = runner.run(main("throw new IllegalStateException(\"boom\");"));

        assertThat(result.status()).isEqualTo(RunStatus.RUNTIME_ERROR);
        assertThat(result.exitCode()).isEqualTo(1);
        assertThat(result.stderr()).contains("IllegalStateException: boom").doesNotContain("ldp:compiled");
    }

    @Test
    void treatsAnyExitCodeFromLearnerCodeAsARuntimeError() {
        // 125 is also what Docker uses when it can't start a container.
        RunResult result = runner.run(main("System.exit(125);"));

        assertThat(result.status()).isEqualTo(RunStatus.RUNTIME_ERROR);
        assertThat(result.exitCode()).isEqualTo(125);
    }

    @Test
    void reportsAMissingMainMethodAsARuntimeError() {
        RunResult result = runner.run(List.of(new SourceFile("Main.java", "public class Main { }")));

        assertThat(result.status()).isEqualTo(RunStatus.RUNTIME_ERROR);
    }

    static List<SourceFile> main(String body) {
        return List.of(new SourceFile("Main.java",
            "public class Main { public static void main(String[] args) throws Exception { " + body + " } }"));
    }
}
