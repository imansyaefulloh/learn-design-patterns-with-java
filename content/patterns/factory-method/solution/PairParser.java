/** Reads lines such as "email=ana@example.com;name=Ana". */
public class PairParser implements ContactParser {

    @Override
    public Contact parse(String line) {
        String name = "";
        String email = "";
        for (String pair : line.split(";")) {
            String[] parts = pair.split("=");
            if (parts[0].equals("name")) {
                name = parts[1];
            } else if (parts[0].equals("email")) {
                email = parts[1];
            }
        }
        return new Contact(name, email);
    }
}
