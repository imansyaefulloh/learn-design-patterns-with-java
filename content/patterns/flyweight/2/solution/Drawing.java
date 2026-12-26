/** Stands for an image. A real one would need several kilobytes. */
public class Drawing {

    private static int created = 0;

    private final String file;

    public Drawing(String file) {
        this.file = file;
        created++;
    }

    public String file() {
        return file;
    }

    public static int created() {
        return created;
    }
}
