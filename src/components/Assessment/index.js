import {Component} from 'react'
import Loader from 'react-loader-spinner'
import Header from '../../components/Header'
import './index.css'

const apiStatus = {
  loading: 'LOADING',
  success: 'SUCCESS',
  failure: 'FAILURE',
}

class Assessment extends Component {
  state = {
    questions: [],
    total: 0,
    status: apiStatus.loading,
    activeIndex: 0,
    answers: {},
    timeLeft: 600,
  }

  componentDidMount() {
    this.getQuestions()
    this.startTimer()
  }

  componentWillUnmount() {
    clearInterval(this.timerId)
  }

  startTimer = () => {
    this.timerId = setInterval(() => {
      this.setState(prevState => {
        if (prevState.timeLeft === 0) {
          clearInterval(this.timerId)
          this.submitAssessment(true)
          return null
        }
        return {timeLeft: prevState.timeLeft - 1}
      })
    }, 1000)
  }

  getQuestions = async () => {
    const response = await fetch('https://apis.ccbp.in/assess/questions')

    if (response.ok) {
      const data = await response.json()
      console.log(data)
      const firstQuestion = data.questions[0]
      const initialAnswers = {}

      if (firstQuestion.options_type === 'SINGLE_SELECT') {
        initialAnswers[firstQuestion.id] = firstQuestion.options[0].id
      }

      this.setState({
        questions: data.questions,
        total: data.total,
        status: apiStatus.success,
        answers: initialAnswers,
      })
    } else {
      this.setState({status: apiStatus.failure})
    }
  }

  openQuestion = index => {
    const {questions, answers} = this.state
    const question = questions[index]

    const updatedAnswers = {...answers}

    if (
      question.options_type === 'SINGLE_SELECT' &&
      !updatedAnswers[question.id]
    ) {
      updatedAnswers[question.id] = question.options[0].id
    }

    this.setState({
      activeIndex: index,
      answers: updatedAnswers,
    })
  }

  selectOption = optionId => {
    const {questions, activeIndex} = this.state
    const question = questions[activeIndex]

    this.setState(prevState => ({
      answers: {
        ...prevState.answers,
        [question.id]: optionId,
      },
    }))
  }

  changeSelect = event => {
    const {questions, activeIndex} = this.state
    const question = questions[activeIndex]

    this.setState(prevState => ({
      answers: {
        ...prevState.answers,
        [question.id]: event.target.value,
      },
    }))
  }

  submitAssessment = timeUp => {
    const {history} = this.props
    const {answers, total, timeLeft} = this.state

    history.replace('/results', {
      score: Object.keys(answers).length,
      total,
      timeTaken: 600 - timeLeft,
      timeUp,
    })
  }

  formatTime = seconds => {
    const h = String(Math.floor(seconds / 3600)).padStart(2, '0')
    const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0')
    const s = String(seconds % 60).padStart(2, '0')

    return `${h}:${m}:${s}`
  }

  renderOptions = question => {
    const {answers} = this.state

    if (question.options_type === 'IMAGE') {
      return (
        <ul className="option-container">
          {question.options.map(option => (
            <li key={option.id}>
              <button
                type="button"
                className={
                  answers[question.id] === option.id
                    ? 'selectedImg'
                    : 'normalImg'
                }
                onClick={() => this.selectOption(option.id)}
              >
                <img src={option.image_url} alt={option.text} />
              </button>
            </li>
          ))}
        </ul>
      )
    }

    if (question.options_type === 'SINGLE_SELECT') {
      return (
        <div className="mini-card">
          <p className="selected-by-default">
            First option is selected by default
          </p>

          <select
            className="select-card"
            value={answers[question.id]}
            onChange={this.changeSelect}
          >
            {question.options.map(option => (
              <option key={option.id} value={option.id}>
                {option.text}
              </option>
            ))}
          </select>
        </div>
      )
    }

    return (
      <ul className="option-container">
        {question.options.map(option => (
          <li key={option.id}>
            <button
              type="button"
              className={
                answers[question.id] === option.id ? 'selected' : 'normal'
              }
              onClick={() => this.selectOption(option.id)}
            >
              {option.text}
            </button>
          </li>
        ))}
      </ul>
    )
  }

  renderSuccessView = () => {
    const {questions, activeIndex, answers, total, timeLeft} = this.state
    const question = questions[activeIndex]
    const answeredCount = Object.keys(answers).length

    return (
      <div className="assessment-main-container">
        <div className="assessment-questions-container">
          <div className="question-main-container">
            <p className="question-text">{question.question_text}</p>
            <hr className="horizontal-line" />

            {this.renderOptions(question)}

            {activeIndex < questions.length - 1 && (
              <button
                type="button"
                className="nxt-button"
                onClick={() => this.openQuestion(activeIndex + 1)}
              >
                Next Question
              </button>
            )}
          </div>
        </div>

        <div className="summary-timer-container">
          <div className="timer-container">
            <p className="time-heading">Time Left</p>
            <p className="timer">{this.formatTime(timeLeft)}</p>
          </div>

          <div className="assessment-summary-container">
            <div className="answered-unanswered-card">
              <p>{answeredCount}</p>
              <p className="answered">Answered Questions</p>

              <p>{total - answeredCount}</p>
              <p className="unanswered">Unanswered Questions</p>
            </div>

            <h1 className="question-number-heading">Questions ({total})</h1>

            <ul className="question-number-card">
              {questions.map((q, index) => (
                <li key={q.id}>
                  <button
                    type="button"
                    className="question-number"
                    onClick={() => this.openQuestion(index)}
                  >
                    {index + 1}
                  </button>
                </li>
              ))}
            </ul>

            <button
              type="button"
              className="submit-btn"
              onClick={() => this.submitAssessment(false)}
            >
              Submit Assessment
            </button>
          </div>
        </div>
      </div>
    )
  }

  renderFailureView = () => (
    <div className="failure-container">
      <div className="failure-content-card">
        <img
          className="failure-image"
          src="https://assets.ccbp.in/frontend/react-js/nxt-assess-failure-img.png"
          alt="failure view"
        />
        <h1 className="something-went-wrong">Oops! Something Went Wrong</h1>
        <p className="some-trouble">We are having some trouble</p>
        <button type="button" className="retry-btn" onClick={this.getQuestions}>
          Retry
        </button>
      </div>
    </div>
  )

  renderLoader = () => (
    <div className="loader-container" data-testid="loader">
      <Loader type="ThreeDots" height={50} width={50} />
    </div>
  )

  render() {
    const {status} = this.state

    return (
      <>
        <Header />

        {status === apiStatus.loading && this.renderLoader()}
        {status === apiStatus.success && this.renderSuccessView()}
        {status === apiStatus.failure && this.renderFailureView()}
      </>
    )
  }
}

export default Assessment
