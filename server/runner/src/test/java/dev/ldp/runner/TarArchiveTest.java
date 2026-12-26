package dev.ldp.runner;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class TarArchiveTest {

    @TempDir
    Path folder;

    @Test
    void isReadableByTheTarCommand() throws Exception {
        String exactlyOneBlock = "x".repeat(512);
        byte[] archive = TarArchive.of(List.of(
            new SourceFile("Main.java", "class Main { String s = \"é\"; }\n"),
            new SourceFile("Empty.java", ""),
            new SourceFile("Block.java", exactlyOneBlock)));

        Process tar = new ProcessBuilder("tar", "-xf", "-", "-C", folder.toString()).inheritIO()
            .redirectInput(ProcessBuilder.Redirect.PIPE).start();
        try (var input = tar.getOutputStream()) {
            input.write(archive);
        }

        assertThat(tar.waitFor()).isZero();
        assertThat(Files.readString(folder.resolve("Main.java"))).isEqualTo("class Main { String s = \"é\"; }\n");
        assertThat(Files.readString(folder.resolve("Empty.java"))).isEmpty();
        assertThat(Files.readString(folder.resolve("Block.java"))).isEqualTo(exactlyOneBlock);
    }
}
