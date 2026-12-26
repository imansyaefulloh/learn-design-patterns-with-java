public class Main {

    public static void main(String[] args) {
        ServiceDesk passports = new ServiceDesk("Passports");
        ServiceDesk permits = new ServiceDesk("Permits");

        passports.welcome("Ana");
        permits.welcome("Ben");
        passports.welcome("Caro");
    }
}
