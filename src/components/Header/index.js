import {Link, withRouter} from 'react-router-dom'
import Cookies from 'js-cookie'

const Header = props => {
  const logout = () => {
    Cookies.remove('jwt_token')
    props.history.replace('/login')
  }

  return (
    <nav>
      <Link to="/">
        <img
          src="https://assets.ccbp.in/frontend/react-js/nxt-assess-logo-img.png"
          alt="website logo"
        />
      </Link>

      <button onClick={logout}>Logout</button>
    </nav>
  )
}

export default withRouter(Header)
