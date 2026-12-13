import { text, type Question } from "@/lib/soal";

const apples = (count: number, gone = 0) =>
  Array.from({ length: count }, (_, i) => (
    <span key={i} className={i >= count - gone ? "gone" : undefined}>🍎</span>
  ));

/** Gambar bantu untuk menghitung, tanpa memberi tahu jawabannya. */
export default function Helper({ question }: { question: Question | null }) {
  return (
    <div className="helper" aria-live="polite">
      {question ? (
        <>
          <p>{text(question)} = ?</p>
          <div className="apples">
            {question.op === "+" ? (
              <>
                {apples(question.a)}
                <span className="plus">+</span>
                {apples(question.b)}
              </>
            ) : (
              apples(question.a, question.b)
            )}
          </div>
        </>
      ) : (
        <p>Hitung soalnya, pilih jawabannya, lalu ketuk gambarnya!</p>
      )}
    </div>
  );
}
