import java.util.ArrayList;
import java.util.List;

record Address(String street, String zipCode, String city) {
}

class CustomerList {
    private final List<Address> addresses = new ArrayList<>();

    void addExamples() {
        addresses.add(new Address("4 Mill Lane", "30175", "Hanover"));
        addresses.add(new Address("18 Harbor Road", "20457", "Hamburg"));
    }
}
