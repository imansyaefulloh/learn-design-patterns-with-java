package dev.ldp.runner;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.List;

/** Builds a tar archive in memory, so files reach the sandbox without a host mount. */
final class TarArchive {

    private static final int BLOCK = 512;

    private TarArchive() {
    }

    static byte[] of(List<SourceFile> files) {
        ByteArrayOutputStream archive = new ByteArrayOutputStream();
        for (SourceFile file : files) {
            byte[] content = file.content().getBytes(StandardCharsets.UTF_8);
            archive.writeBytes(header(file.name(), content.length));
            archive.writeBytes(content);
            archive.writeBytes(new byte[(BLOCK - content.length % BLOCK) % BLOCK]);
        }
        archive.writeBytes(new byte[2 * BLOCK]);
        return archive.toByteArray();
    }

    private static byte[] header(String name, int size) {
        byte[] header = new byte[BLOCK];
        put(header, 0, name);
        put(header, 100, "0000644\0");
        put(header, 108, "0000000\0");
        put(header, 116, "0000000\0");
        put(header, 124, "%011o\0".formatted(size));
        put(header, 136, "00000000000\0");
        put(header, 148, "        ");
        put(header, 156, "0");
        put(header, 257, "ustar\00000");

        int checksum = 0;
        for (byte value : header) {
            checksum += value & 0xff;
        }
        put(header, 148, "%06o\0 ".formatted(checksum));
        return header;
    }

    private static void put(byte[] header, int offset, String value) {
        byte[] bytes = value.getBytes(StandardCharsets.US_ASCII);
        System.arraycopy(bytes, 0, header, offset, bytes.length);
    }
}
