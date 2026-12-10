function bindQuizzes() {
  document.querySelectorAll(".quiz:not([data-quiz-bound])").forEach((quiz) => {
    quiz.dataset.quizBound = "true";
    quiz.querySelector(".quiz-check").addEventListener("click", () => {
      const answer = quiz.querySelector("input:checked");
      const result = quiz.querySelector(".quiz-result");
      quiz.querySelector(".quiz-correct")?.classList.remove("quiz-correct");

      if (!answer) {
        result.textContent = "Choose an answer first.";
        return;
      }
      if (answer.value !== quiz.dataset.answer) {
        result.textContent = "Try again.";
        return;
      }

      answer.closest("label").classList.add("quiz-correct");
      result.replaceChildren("✓ Correct.", document.createElement("br"), quiz.dataset.explanation);
    });
  });
}

if (typeof document$ === "undefined") bindQuizzes();
else document$.subscribe(bindQuizzes);
