import { useNavigate } from 'react-router-dom'
import './Home.css'

function Home() {
  const navigate = useNavigate()

  return (
    <div className="home-page">
      <div className="home-container">
        <div className="logo-section">
          <svg className="logo" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="50" cy="50" r="45" stroke="#3b82f6" strokeWidth="3" />
            <path 
              d="M30 50 L45 35 L45 45 L70 45 L70 55 L45 55 L45 65 Z" 
              fill="#3b82f6"
            />
            <circle cx="70" cy="50" r="8" fill="#60a5fa" />
          </svg>
          <h1 className="brand-name">BlitzPay</h1>
        </div>
        
        <p className="tagline">Lightning-fast SOL transfers at your fingertips</p>
        
        <p className="description">
          Send Solana instantly with secure authentication and seamless user experience.
          Your gateway to the future of digital payments.
        </p>
        
        <button className="get-started-btn" onClick={() => navigate('/signup')}>
          Get Started
          <svg className="arrow-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M7 3L14 10L7 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        
        <div className="already-member">
          Already have an account?{' '}
          <span className="login-link" onClick={() => navigate('/login')}>
            Log in
          </span>
        </div>
      </div>
      
      <div className="background-effects">
        <div className="gradient-orb orb-1"></div>
        <div className="gradient-orb orb-2"></div>
        <div className="gradient-orb orb-3"></div>
      </div>
    </div>
  )
}

export default Home
