package dev.ldp.runner;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatIllegalStateException;

import java.util.Set;
import org.junit.jupiter.api.Test;

class RuntimeCheckTest {

    @Test
    void allowsAnyRuntimeWhenGvisorIsNotRequired() {
        assertThatCode(() -> RuntimeCheck.verify(false, "runc", Set.of("runc"))).doesNotThrowAnyException();
    }

    @Test
    void acceptsGvisorWhenRequiredAndInstalled() {
        assertThatCode(() -> RuntimeCheck.verify(true, "runsc", Set.of("runc", "runsc"))).doesNotThrowAnyException();
    }

    @Test
    void refusesAnotherRuntimeWhenGvisorIsRequired() {
        assertThatIllegalStateException()
            .isThrownBy(() -> RuntimeCheck.verify(true, "runc", Set.of("runc", "runsc")))
            .withMessageContaining("SANDBOX_RUNTIME");
    }

    @Test
    void refusesToStartWhenGvisorIsRequiredButNotInstalled() {
        assertThatIllegalStateException()
            .isThrownBy(() -> RuntimeCheck.verify(true, "runsc", Set.of("runc")))
            .withMessageContaining("not installed");
    }
}
