package dev.ldp.api;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import dev.ldp.api.RunRequest.SourceFile;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class RunRequestTest {

    private static final SourceFile MAIN = new SourceFile("Main.java", "class Main { }");

    @Test
    void acceptsTwentyFiles() {
        assertThatCode(() -> new RunRequest(filesIncludingMain(20)).validate()).doesNotThrowAnyException();
    }

    @Test
    void rejectsTwentyOneFiles() {
        assertRejected(filesIncludingMain(21), "at most 20 files");
    }

    @Test
    void rejectsNoFiles() {
        assertRejected(null, "Main.java");
        assertRejected(List.of(), "Main.java");
    }

    @Test
    void rejectsASubmissionWithoutMain() {
        assertRejected(List.of(new SourceFile("Order.java", "")), "Main.java");
    }

    @Test
    void rejectsDuplicateNames() {
        assertRejected(List.of(MAIN, MAIN), "more than once");
    }

    @Test
    void rejectsNamesThatDifferOnlyInCase() {
        assertRejected(List.of(MAIN, new SourceFile("Order.java", ""), new SourceFile("ORDER.java", "")),
            "more than once");
    }

    @ParameterizedTest
    @ValueSource(strings = {"order.java", "Order", "../Order.java", "a/Order.java", "Order.java ", "Order.java\n", ""})
    void rejectsInvalidNames(String name) {
        assertRejected(List.of(MAIN, new SourceFile(name, "")), "file name");
    }

    @Test
    void rejectsNamesLongerThanOneHundredCharacters() {
        assertRejected(List.of(MAIN, new SourceFile("A".repeat(96) + ".java", "")), "file name");
    }

    @Test
    void rejectsMissingEntriesNamesAndContent() {
        assertRejected(Arrays.asList(MAIN, null), "file name");
        assertRejected(List.of(MAIN, new SourceFile(null, "")), "file name");
        assertRejected(List.of(MAIN, new SourceFile("Order.java", null)), "content");
    }

    @Test
    void acceptsExactlySixtyFourKilobytesAndRejectsOneByteMore() {
        assertThatCode(() -> new RunRequest(List.of(new SourceFile("Main.java", "x".repeat(65_536)))).validate())
            .doesNotThrowAnyException();
        assertThatExceptionOfType(SubmissionTooLargeException.class)
            .isThrownBy(() -> new RunRequest(List.of(new SourceFile("Main.java", "x".repeat(65_537)))).validate());
    }

    @Test
    void measuresSizeInBytesNotCharacters() {
        assertThatExceptionOfType(SubmissionTooLargeException.class)
            .isThrownBy(() -> new RunRequest(List.of(new SourceFile("Main.java", "é".repeat(40_000)))).validate());
    }

    private static void assertRejected(List<SourceFile> files, String message) {
        assertThatExceptionOfType(InvalidSubmissionException.class)
            .isThrownBy(() -> new RunRequest(files).validate())
            .satisfies(e -> assertThat(e.getMessage()).contains(message));
    }

    private static List<SourceFile> filesIncludingMain(int count) {
        List<SourceFile> files = new ArrayList<>(List.of(MAIN));
        IntStream.range(1, count).forEach(i -> files.add(new SourceFile("File" + i + ".java", "")));
        return files;
    }
}
