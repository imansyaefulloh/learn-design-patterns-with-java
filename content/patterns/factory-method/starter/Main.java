public class Main {

    public static void main(String[] args) {
        String fromShop = """
            Ana,ana@example.com
            Ben,not-an-email
            Caro,caro@example.com""";
        String fromPartner = "email=dina@example.com;name=Dina";

        new ImportJob("csv").run(fromShop);
        new ImportJob("pairs").run(fromPartner);
    }
}
