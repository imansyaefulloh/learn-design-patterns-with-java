package dev.ldp.runner;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class SourceFileTest {

    @Test
    void acceptsAPlainJavaFileName() {
        assertThatCode(() -> new SourceFile("Order_2.java", "")).doesNotThrowAnyException();
    }

    @ParameterizedTest
    @ValueSource(strings = {
        "", "Main", "main.java", "../Main.java", "a/Main.java", "/Main.java", "Main.java\n", "-Main.java", "Main.java.sh"
    })
    void rejectsNamesThatCouldEscapeTheSourceFolder(String name) {
        assertThatIllegalArgumentException().isThrownBy(() -> new SourceFile(name, ""));
    }

    @Test
    void rejectsNamesTooLongForATarHeader() {
        assertThatIllegalArgumentException().isThrownBy(() -> new SourceFile("A".repeat(96) + ".java", ""));
    }

    @Test
    void rejectsMissingValues() {
        assertThatIllegalArgumentException().isThrownBy(() -> new SourceFile(null, ""));
        assertThatIllegalArgumentException().isThrownBy(() -> new SourceFile("Main.java", null));
    }
}
