import Header from '../../components/Header'

const Result = props => {
  const {location, history} = props

  const state = location.state || {}

  const {score = 0, total = 0, timeTaken = 0, timeUp = false} = state

  const formatTime = s => {
    const h = String(Math.floor(s / 3600)).padStart(2, '0')
    const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0')
    const sec = String(s % 60).padStart(2, '0')

    return `${h}:${m}:${sec}`
  }

  const reattempt = () => {
    history.replace('/assessment')
  }

  return (
    <>
      <Header />

      {timeUp ? (
        <>
          <h1>Time is up!</h1>

          <p>You did not complete the assessment within the time</p>

          <img
            src="https://assets.ccbp.in/frontend/react-js/nxt-assess-time-up-img.png"
            alt="time up"
          />
        </>
      ) : (
        <>
          <h1>Congrats! You completed the assessment</h1>

          <img
            src="https://assets.ccbp.in/frontend/react-js/nxt-assess-submit-img.png"
            alt="submit"
          />
        </>
      )}

      <p>Your score</p>
      <p>{score}</p>

      <p>Time Taken</p>
      <p>{formatTime(timeTaken)}</p>

      <button onClick={reattempt}>Reattempt</button>
    </>
  )
}

export default Result
