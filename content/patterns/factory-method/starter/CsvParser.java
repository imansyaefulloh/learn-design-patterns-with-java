/** Reads lines such as "Ana,ana@example.com". */
public class CsvParser {

    public Contact parse(String line) {
        String[] cells = line.split(",");
        return new Contact(cells[0], cells[1]);
    }
}
