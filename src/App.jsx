import React from 'react'
import './App.css'

const questions = [
  { category: "HTML", question: "Which tag defines an internal style sheet?", options: ["<script>", "<css>", "<style>", "<link>"], correct: 2, explanation: "<style> goes in <head> to write CSS inside HTML." },
  { category: "CSS", question: "Which property controls text size?", options: ["font-style", "text-size", "font-size", "text-scale"], correct: 2, explanation: "font-size sets the size of text." },
  { category: "JavaScript", question: "Which method adds an element to the end of an array?", options: ["push()", "pop()", "append()", "insert()"], correct: 0, explanation: "push() adds to the end of an array." },
  { category: "JavaScript", question: "What does DOM stand for?", options: ["Document Object Model", "Data Object Method", "Display Output Mode", "Document Order Map"], correct: 0, explanation: "DOM = Document Object Model. It lets JS interact with the page." },
  { category: "HTML", question: "Which attribute makes an input field required?", options: ["mandatory", "required", "validate", "must"], correct: 1, explanation: "The required attribute stops form submission if field is empty." },
  { category: "CSS", question: "What does position: absolute do?", options: ["Fixes to viewport", "Positions relative to nearest positioned ancestor", "Makes it float", "Removes it"], correct: 1, explanation: "Absolute positioning is relative to nearest positioned ancestor." },
  { category: "JavaScript", question: "How do you select id='box' in JS?", options: ["document.getElement('box')", "document.querySelector('.box')", "document.getElementById('box')", "document.find('#box')"], correct: 2, explanation: "getElementById('box') selects by ID." },
  { category: "CSS", question: "Which flexbox property aligns items on the main axis?", options: ["align-items", "justify-content", "flex-direction", "align-self"], correct: 1, explanation: "justify-content works on the main (horizontal) axis." },
  { category: "JavaScript", question: "What does typeof null return?", options: ['"null"', '"undefined"', '"object"', '"boolean"'], correct: 2, explanation: "typeof null returns 'object' — a famous JS bug!" },
  { category: "HTML", question: "Which element creates a hyperlink?", options: ["<link>", "<href>", "<a>", "<url>"], correct: 2, explanation: "<a> tag creates hyperlinks using the href attribute." }
]

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5)
}

function StartScreen({ onStart }) {
  const hs = localStorage.getItem("hs")
  return (
    <div>
      <h2>Web Dev Quiz App</h2>
      <p>10 questions on HTML, CSS and JavaScript.</p>
      {hs && <p>Best Score: {hs}</p>}
      <button onClick={onStart}>Start Quiz</button>
    </div>
  )
}

function QuizScreen({ qs, onDone }) {
  const [curr, setCurr]         = React.useState(0)
  const [score, setScore]       = React.useState(0)
  const [correct, setCorrect]   = React.useState(0)
  const [wrong, setWrong]       = React.useState(0)
  const [picked, setPicked]     = React.useState(null)
  const [timeLeft, setTimeLeft] = React.useState(30)
  const [feedback, setFeedback] = React.useState(false)
  const [timedOut, setTimedOut] = React.useState(false)

  const q = qs[curr]
  const done = picked !== null || timedOut

  React.useEffect(() => {
    if (done) return
    const t = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(t)
          setTimedOut(true)
          setFeedback(true)
          setWrong(w => w + 1)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(t)
  }, [curr, done])

  function pick(i) {
    if (done) return
    setPicked(i)
    setFeedback(true)
    if (i === q.correct) {
      setScore(s => s + 10 + Math.max(0, timeLeft))
      setCorrect(c => c + 1)
    } else {
      setWrong(w => w + 1)
    }
  }

  function next() {
    if (curr + 1 >= qs.length) {
      onDone({ score, correct, wrong })
    } else {
      setCurr(c => c + 1)
      setPicked(null)
      setFeedback(false)
      setTimedOut(false)
      setTimeLeft(30)
    }
  }

  function btnClass(i) {
    if (!done) return "option"
    if (i === q.correct) return "option correct"
    if (i === picked) return "option wrong"
    return "option"
  }

  return (
    <div>
      <p>Question {curr + 1} of {qs.length} &nbsp;|&nbsp; Score: {score}</p>
      <p className={`timer ${timeLeft <= 10 ? "red" : ""}`}>⏱ {timeLeft}s</p>
      <hr />
      <p><b>[{q.category}]</b> {q.question}</p>
      <br />
      {q.options.map((opt, i) => (
        <button key={i} className={btnClass(i)} onClick={() => pick(i)} disabled={done}>
          {opt}
        </button>
      ))}
      {feedback && (
        <div className="feedback">
          {timedOut && !picked ? "⏰ Time's up! " : picked === q.correct ? "✅ Correct! " : "❌ Wrong! "}
          {q.explanation}
        </div>
      )}
      {done && (
        <button style={{ marginTop: "12px" }} onClick={next}>
          {curr + 1 >= qs.length ? "See Results" : "Next →"}
        </button>
      )}
    </div>
  )
}

function ResultScreen({ result, total, onRestart, onMenu }) {
  const { score, correct, wrong } = result
  const pct = Math.round((correct / total) * 100)
  const prev = parseInt(localStorage.getItem("hs") || "0")
  const newHigh = score > prev
  if (newHigh) localStorage.setItem("hs", score)

  return (
    <div>
      <h2>Results</h2>
      {newHigh && <p style={{ color: "green" }}>⭐ New High Score!</p>}
      <p>Score: <b>{score}</b></p>
      <p>Correct: {correct} &nbsp; Wrong: {wrong} &nbsp; Accuracy: {pct}%</p>
      <hr />
      <button onClick={onMenu}>← Menu</button>
      <button onClick={onRestart}>Play Again</button>
    </div>
  )
}

function App() {
  const [screen, setScreen] = React.useState("start")
  const [qs, setQs]         = React.useState([])
  const [result, setResult] = React.useState(null)

  function start() {
    setQs(shuffle(questions))
    setScreen("quiz")
  }

  function finish(r) {
    setResult(r)
    setScreen("result")
  }

  if (screen === "start")  return <StartScreen onStart={start} />
  if (screen === "quiz")   return <QuizScreen qs={qs} onDone={finish} />
  if (screen === "result") return <ResultScreen result={result} total={qs.length} onRestart={start} onMenu={() => setScreen("start")} />
}

export default App