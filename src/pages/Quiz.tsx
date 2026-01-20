import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { QuizQuestion, QuizState } from '../types';

const questions: QuizQuestion[] = [
  {
    id: 1,
    question: 'What is the code rate of a Hamming (7,4) code?',
    type: 'multiple-choice',
    options: ['4/7 ≈ 0.571', '3/7 ≈ 0.429', '1/2 = 0.5', '7/4 = 1.75'],
    correctAnswer: 0,
    hint: 'Code rate R = k/n, where k is the number of data bits and n is the codeword length.',
    explanation:
      'The Hamming (7,4) code has k=4 data bits and n=7 codeword bits, so R = 4/7 ≈ 0.571.',
  },
  {
    id: 2,
    question:
      'If the syndrome of a received Hamming (7,4) codeword is [0, 0, 0], what does this indicate?',
    type: 'multiple-choice',
    options: [
      'No error detected',
      'Error at position 1',
      'Multiple errors detected',
      'Parity bits are all zero',
    ],
    correctAnswer: 0,
    hint: 'The syndrome is zero only when the received word is a valid codeword.',
    explanation:
      'A zero syndrome indicates that H × r^T = 0, meaning the received word satisfies all parity checks and is a valid codeword (no detectable error).',
  },
  {
    id: 3,
    question:
      'True or False: A Hamming (7,4) code can correct any single-bit error AND detect any double-bit error simultaneously.',
    type: 'true-false',
    options: ['True', 'False'],
    correctAnswer: 1,
    hint: 'Think about what happens when you try to correct a double-bit error.',
    explanation:
      'False. While the code can correct single errors OR detect double errors, it cannot do both simultaneously. If two errors occur, the syndrome will be non-zero and the decoder will attempt correction, but will "correct" to the wrong codeword.',
  },
  {
    id: 4,
    question:
      'What is the constraint length K of a (2,1,3) convolutional code?',
    type: 'multiple-choice',
    options: ['K = 3', 'K = 2', 'K = 1', 'K = 4'],
    correctAnswer: 0,
    hint: 'The constraint length is given in the code notation (n,k,K).',
    explanation:
      'In the notation (n,k,K), the third parameter is the constraint length. For a (2,1,3) code, K=3, meaning the encoder has memory of 2 previous bits (K-1 memory elements).',
  },
  {
    id: 5,
    question:
      'How many states does the trellis of a (2,1,3) convolutional code have?',
    type: 'multiple-choice',
    options: ['4 states', '2 states', '8 states', '3 states'],
    correctAnswer: 0,
    hint: 'The number of states is 2^(K-1), where K is the constraint length.',
    explanation:
      'For K=3, there are 2^(K-1) = 2^2 = 4 states, representing all possible combinations of the two memory elements: 00, 01, 10, 11.',
  },
  {
    id: 6,
    question:
      'True or False: The Viterbi algorithm finds the maximum likelihood sequence by exploring all possible paths through the trellis.',
    type: 'true-false',
    options: ['True', 'False'],
    correctAnswer: 1,
    hint: 'Consider how Viterbi uses survivor paths to reduce complexity.',
    explanation:
      'False. While Viterbi does find the maximum likelihood sequence, it achieves this efficiently by keeping only one survivor path per state at each time step, rather than exploring all 2^n possible paths.',
  },
  {
    id: 7,
    question:
      'What is the free distance of the (2,1,3) convolutional code with generators g1=[1,1,1] and g2=[1,0,1]?',
    type: 'multiple-choice',
    options: ['d_free = 5', 'd_free = 3', 'd_free = 4', 'd_free = 7'],
    correctAnswer: 0,
    hint: 'The free distance is the minimum Hamming weight of any non-zero codeword sequence.',
    explanation:
      'The free distance of this code is 5, which means it can correct up to floor((5-1)/2) = 2 bit errors per constraint length.',
  },
  {
    id: 8,
    question:
      'In systematic encoding for Hamming codes, where are the parity bits typically placed?',
    type: 'multiple-choice',
    options: [
      'After the data bits',
      'Before the data bits',
      'Interleaved with data bits at positions 1, 2, 4...',
      'At random positions',
    ],
    correctAnswer: 0,
    hint: 'Check the format used in the simulator: [d1, d2, d3, d4, p1, p2, p3].',
    explanation:
      'In systematic form, the data bits appear first unchanged, followed by the parity bits. This makes encoding and decoding simpler since the message can be read directly from the codeword.',
  },
  {
    id: 9,
    question:
      'What does a path metric represent in Viterbi decoding?',
    type: 'multiple-choice',
    options: [
      'Cumulative Hamming distance from received sequence',
      'Number of state transitions',
      'Probability of the path',
      'Number of errors corrected',
    ],
    correctAnswer: 0,
    hint: 'The Viterbi algorithm minimizes a distance metric.',
    explanation:
      'The path metric is the cumulative Hamming distance between the received bits and the expected output bits along a path through the trellis. The survivor path with minimum metric is chosen.',
  },
  {
    id: 10,
    question:
      'True or False: Convolutional codes generally provide better error correction than block codes of the same rate because they have memory.',
    type: 'true-false',
    options: ['True', 'False'],
    correctAnswer: 0,
    hint: 'Think about how memory allows the code to "spread" information.',
    explanation:
      'True. The memory in convolutional codes allows each output bit to depend on multiple input bits, effectively spreading the information and providing coding gain. This generally results in better error correction performance compared to memoryless block codes of the same rate.',
  },
];

const STORAGE_KEY = 'error-control-coding-quiz';

export function Quiz() {
  const [state, setState] = useState<QuizState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return { answers: {}, submitted: false, score: 0 };
      }
    }
    return { answers: {}, submitted: false, score: 0 };
  });

  const [showHints, setShowHints] = useState<Record<number, boolean>>({});

  // Save to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const handleAnswer = (questionId: number, answerIndex: number) => {
    if (state.submitted) return;

    setState((prev) => ({
      ...prev,
      answers: {
        ...prev.answers,
        [questionId]: answerIndex,
      },
    }));
  };

  const handleSubmit = () => {
    const score = questions.reduce((acc, q) => {
      return acc + (state.answers[q.id] === q.correctAnswer ? 1 : 0);
    }, 0);

    setState((prev) => ({
      ...prev,
      submitted: true,
      score,
    }));
  };

  const handleReset = () => {
    setState({ answers: {}, submitted: false, score: 0 });
    setShowHints({});
    localStorage.removeItem(STORAGE_KEY);
  };

  const toggleHint = (questionId: number) => {
    setShowHints((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  const downloadAnswers = () => {
    const lines = [
      'Error-Control Coding Quiz Results',
      '================================',
      `Score: ${state.score}/${questions.length}`,
      '',
      'Questions and Answers:',
      '',
    ];

    questions.forEach((q, idx) => {
      const userAnswer = state.answers[q.id];
      const isCorrect = userAnswer === q.correctAnswer;

      lines.push(`${idx + 1}. ${q.question}`);
      lines.push(`   Your answer: ${userAnswer !== undefined ? q.options[userAnswer] : 'Not answered'}`);
      lines.push(`   Correct answer: ${q.options[q.correctAnswer]}`);
      lines.push(`   ${isCorrect ? '✓ Correct' : '✗ Incorrect'}`);
      lines.push(`   Explanation: ${q.explanation}`);
      lines.push('');
    });

    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'quiz-results.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const answeredCount = Object.keys(state.answers).length;
  const progress = (answeredCount / questions.length) * 100;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200">
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            to="/"
            className="text-cyan-400 hover:text-cyan-300 text-sm mb-4 inline-block"
          >
            ← Back to Simulator
          </Link>
          <h1 className="text-3xl font-bold text-cyan-400">
            Error-Control Coding Quiz
          </h1>
          <p className="text-slate-400 mt-2">
            Test your understanding of Hamming and convolutional codes
          </p>
        </div>

        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-slate-400 mb-2">
            <span>Progress: {answeredCount}/{questions.length} answered</span>
            {state.submitted && (
              <span className="text-cyan-400">
                Score: {state.score}/{questions.length} (
                {Math.round((state.score / questions.length) * 100)}%)
              </span>
            )}
          </div>
          <div className="w-full bg-slate-700 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-300 ${
                state.submitted
                  ? state.score === questions.length
                    ? 'bg-green-500'
                    : 'bg-orange-500'
                  : 'bg-cyan-500'
              }`}
              style={{ width: `${state.submitted ? 100 : progress}%` }}
            />
          </div>
        </div>

        {/* Questions */}
        <div className="space-y-6">
          {questions.map((q, idx) => {
            const userAnswer = state.answers[q.id];
            const isCorrect = userAnswer === q.correctAnswer;
            const showResult = state.submitted;

            return (
              <div
                key={q.id}
                className={`panel ${
                  showResult
                    ? isCorrect
                      ? 'border-green-500'
                      : 'border-red-500'
                    : ''
                }`}
              >
                <div className="flex items-start gap-4">
                  <span className="text-cyan-400 font-bold text-lg">
                    {idx + 1}.
                  </span>
                  <div className="flex-1">
                    <p className="text-slate-200 mb-4">{q.question}</p>

                    {/* Options */}
                    <div className="space-y-2">
                      {q.options.map((option, optIdx) => {
                        const isSelected = userAnswer === optIdx;
                        const isCorrectOption = q.correctAnswer === optIdx;

                        let optionClass =
                          'w-full text-left px-4 py-3 rounded-lg border transition-all ';

                        if (showResult) {
                          if (isCorrectOption) {
                            optionClass +=
                              'bg-green-900/30 border-green-500 text-green-400';
                          } else if (isSelected && !isCorrectOption) {
                            optionClass +=
                              'bg-red-900/30 border-red-500 text-red-400';
                          } else {
                            optionClass +=
                              'bg-slate-800 border-slate-600 text-slate-400';
                          }
                        } else {
                          if (isSelected) {
                            optionClass +=
                              'bg-cyan-900/30 border-cyan-500 text-cyan-400';
                          } else {
                            optionClass +=
                              'bg-slate-800 border-slate-600 text-slate-300 hover:border-slate-500';
                          }
                        }

                        return (
                          <button
                            key={optIdx}
                            onClick={() => handleAnswer(q.id, optIdx)}
                            disabled={state.submitted}
                            className={optionClass}
                          >
                            <span className="font-mono mr-3">
                              {String.fromCharCode(65 + optIdx)}.
                            </span>
                            {option}
                            {showResult && isCorrectOption && (
                              <span className="ml-2">✓</span>
                            )}
                            {showResult && isSelected && !isCorrectOption && (
                              <span className="ml-2">✗</span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Hint toggle */}
                    {!state.submitted && (
                      <button
                        onClick={() => toggleHint(q.id)}
                        className="mt-3 text-sm text-slate-500 hover:text-slate-400"
                      >
                        {showHints[q.id] ? 'Hide hint' : 'Show hint'}
                      </button>
                    )}

                    {/* Hint */}
                    {showHints[q.id] && !state.submitted && (
                      <div className="mt-2 p-3 bg-slate-900 rounded-lg text-sm text-slate-400">
                        <span className="text-cyan-400">Hint:</span> {q.hint}
                      </div>
                    )}

                    {/* Explanation (after submit) */}
                    {showResult && (
                      <div
                        className={`mt-3 p-3 rounded-lg text-sm ${
                          isCorrect
                            ? 'bg-green-900/20 text-green-300'
                            : 'bg-red-900/20 text-red-300'
                        }`}
                      >
                        <span className="font-medium">Explanation:</span>{' '}
                        {q.explanation}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div className="mt-8 flex gap-4 justify-center">
          {!state.submitted ? (
            <button
              onClick={handleSubmit}
              disabled={answeredCount < questions.length}
              className="px-8 py-3 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
            >
              Submit Quiz
            </button>
          ) : (
            <>
              <button
                onClick={downloadAnswers}
                className="px-6 py-3 bg-green-600 hover:bg-green-500 text-white font-medium rounded-lg transition-colors"
              >
                Download Results
              </button>
              <button
                onClick={handleReset}
                className="px-6 py-3 bg-slate-600 hover:bg-slate-500 text-white font-medium rounded-lg transition-colors"
              >
                Retake Quiz
              </button>
            </>
          )}
        </div>

        {/* Final score display */}
        {state.submitted && (
          <div className="mt-8 text-center">
            <div
              className={`inline-block px-8 py-4 rounded-xl ${
                state.score === questions.length
                  ? 'bg-green-900/30 border border-green-500'
                  : state.score >= questions.length * 0.7
                  ? 'bg-cyan-900/30 border border-cyan-500'
                  : 'bg-orange-900/30 border border-orange-500'
              }`}
            >
              <p className="text-2xl font-bold">
                {state.score === questions.length
                  ? 'Perfect Score!'
                  : state.score >= questions.length * 0.7
                  ? 'Great Job!'
                  : 'Keep Learning!'}
              </p>
              <p className="text-lg mt-1">
                You scored {state.score} out of {questions.length} (
                {Math.round((state.score / questions.length) * 100)}%)
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
