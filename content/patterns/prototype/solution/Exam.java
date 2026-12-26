import java.util.ArrayList;
import java.util.List;

public class Exam {

    private String title;
    private final List<Question> questions = new ArrayList<>();

    public Exam(String title) {
        this.title = title;
    }

    /** A separate exam. Changing one never affects the other. */
    public Exam copy() {
        Exam copy = new Exam(title);
        for (Question question : questions) {
            copy.questions.add(question.copy());
        }
        return copy;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public List<Question> getQuestions() {
        return questions;
    }

    public void print() {
        System.out.println(title);
        for (Question question : questions) {
            System.out.println("  - " + question.describe());
        }
    }
}
