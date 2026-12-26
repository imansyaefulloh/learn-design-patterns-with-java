import java.util.ArrayList;
import java.util.List;

public class Exam {

    private String title;
    private List<Question> questions = new ArrayList<>();

    public Exam(String title) {
        this.title = title;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public List<Question> getQuestions() {
        return questions;
    }

    public void setQuestions(List<Question> questions) {
        this.questions = questions;
    }

    public void print() {
        System.out.println(title);
        for (Question question : questions) {
            System.out.println("  - " + question.describe());
        }
    }
}
