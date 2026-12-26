import java.util.List;

public class Main {

    public static void main(String[] args) {
        Exam spring = new Exam("Biology, spring");
        spring.getQuestions().add(new OpenQuestion("What does a cell wall do?"));
        spring.getQuestions().add(new ChoiceQuestion("Which one is a mammal?", List.of("bat", "owl")));

        Exam autumn = spring.copy();
        autumn.setTitle("Biology, autumn");
        autumn.getQuestions().get(0).setText("What does a cell membrane do?");
        autumn.getQuestions().add(new OpenQuestion("Why do leaves change color?"));

        spring.print();
        autumn.print();
    }
}
