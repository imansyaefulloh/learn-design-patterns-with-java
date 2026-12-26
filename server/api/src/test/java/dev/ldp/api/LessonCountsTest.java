package dev.ldp.api;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class LessonCountsTest {

    @TempDir
    Path folder;

    @Test
    void startsEmptyAndCountsEachLesson() {
        LessonCounts counts = countsIn(folder);
        assertThat(counts.all()).isEmpty();

        counts.add("strategy");
        counts.add("strategy");
        counts.add("observer");

        assertThat(counts.all()).containsExactlyInAnyOrderEntriesOf(Map.of("strategy", 2L, "observer", 1L));
    }

    @Test
    void keepsTotalsAfterARestart() {
        countsIn(folder).add("strategy");

        LessonCounts restarted = countsIn(folder);
        restarted.add("strategy");

        assertThat(restarted.all()).isEqualTo(Map.of("strategy", 2L));
    }

    @Test
    void losesNothingWhenManyLearnersFinishAtOnce() {
        LessonCounts counts = countsIn(folder);

        IntStream.range(0, 200).parallel().forEach(i -> counts.add("strategy"));

        assertThat(countsIn(folder).all()).isEqualTo(Map.of("strategy", 200L));
    }

    @Test
    void createsAMissingFolder() {
        Path missing = folder.resolve("a/b");

        countsIn(missing).add("strategy");

        assertThat(countsIn(missing).all()).isEqualTo(Map.of("strategy", 1L));
    }

    @Test
    void ignoresDamagedLinesButKeepsTheRest() throws Exception {
        Files.writeString(folder.resolve("lesson-counts.properties"), "strategy=7\nobserver=lots\n");

        assertThat(countsIn(folder).all()).isEqualTo(Map.of("strategy", 7L));
    }

    @Test
    void keepsCountingInMemoryWhenTheFolderCannotBeWritten() throws Exception {
        Path file = Files.createFile(folder.resolve("not-a-folder"));
        LessonCounts counts = countsIn(file);

        counts.add("strategy");

        assertThat(counts.all()).isEqualTo(Map.of("strategy", 1L));
    }

    private static LessonCounts countsIn(Path folder) {
        return new LessonCounts(new CountProperties(folder));
    }
}
