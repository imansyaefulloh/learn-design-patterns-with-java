public class Main {

    public static void main(String[] args) {
        PhoneList list = new PhoneList(new PhoneBookAdapter(new OldPhoneBook()));

        list.printAll();
        System.out.println("Joris has number " + list.numberOf("Joris"));
        System.out.println("Vera has number " + list.numberOf("Vera"));
    }
}
