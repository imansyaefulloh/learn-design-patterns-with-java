import java.util.Set;

public class Main {

    public static void main(String[] args) {
        Nurse ella = new Nurse("Ella", Set.of("Monday"));
        Nurse priya = new Nurse("Priya", Set.of("Tuesday"));
        Nurse tomas = new Nurse("Tomas", Set.of("Friday", "Saturday", "Sunday"));
        Nurse dario = new Nurse("Dario", Set.of("Friday", "Saturday", "Sunday"));

        ella.addColleagues(priya, tomas, dario);
        priya.addColleagues(ella, tomas, dario);
        tomas.addColleagues(ella, priya, dario);
        dario.addColleagues(ella, priya, tomas);

        ella.swap("Friday");
        priya.swap("Saturday");
        ella.swap("Sunday");
        tomas.swap("Wednesday");
    }
}
