import java.util.List;

public class Main {

    public static void main(String[] args) {
        List<Apartment> apartments = List.of(
                new Apartment("Mill Lane", 680, 45, true, false),
                new Apartment("Oak Street", 890, 60, false, true),
                new Apartment("Harbor Road", 1450, 95, false, true),
                new Apartment("Station Square", 750, 50, false, false));

        Rule balcony = Apartment::balcony;
        Rule garden = Apartment::garden;
        ApartmentSearch search = new ApartmentSearch();

        Rule first = new AllOf(List.of(
                apartment -> apartment.rent() <= 900,
                new AnyOf(List.of(balcony, garden))));
        System.out.println("Up to $900, balcony or garden: " + search.find(apartments, first));

        Rule second = new AnyOf(List.of(
                new AllOf(List.of(apartment -> apartment.rent() <= 700, balcony)),
                new AllOf(List.of(apartment -> apartment.squareMeters() >= 80, garden))));
        System.out.println("Cheap with balcony, or large with garden: " + search.find(apartments, second));
    }
}
