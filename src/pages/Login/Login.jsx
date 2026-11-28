import { useState, useEffect } from 'react'
import { Eye, EyeOff, LogIn } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import logo from '../../assets/images/logo.svg'
import { authAPI } from '../../services/api'
import { useToast } from '../../context/ToastContext'

export default function Login({ onLoginSuccess }) {
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({ username: '', password: '' })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { showToast } = useToast()

  // Check if already logged in
  useEffect(() => {
    if (authAPI.isAuthenticated()) {
      window.location.href = '/dashboard'
    }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      const response = await authAPI.login(formData.username, formData.password)
      
      // Store token and user data
      localStorage.setItem('access_token', response.data.access_token)
      localStorage.setItem('user', JSON.stringify(response.data.user))
      
      showToast(`✅ Welcome back, ${response.data.user.name}!`, 'success')
      
      // Call the callback to refresh auth state
      if (onLoginSuccess) {
        onLoginSuccess()
      }
      
      // Force a hard navigation to ensure App.jsx re-renders
      window.location.href = '/dashboard'
      
    } catch (error) {
      console.error('Login error:', error)
      if (error.response?.status === 401) {
        setError('Invalid username or password')
        showToast('❌ Invalid username or password', 'error')
      } else {
        setError('An error occurred during login. Please try again.')
        showToast('❌ Login failed. Please try again.', 'error')
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] p-4">
      <div className="bg-white rounded-2xl shadow-md border border-[#e9edf2] w-full max-w-md p-8">
        <div className="text-center mb-8">
          <img src={logo} alt="KKM-LSFI Logo" className="w-20 h-20 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-[#1a3b5c]">KKM-LSFI</h1>
          <p className="text-sm text-[#64748b]">Church Management System</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-red-600 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-xs font-semibold text-[#64748b] block mb-1.5">Username</label>
            <input
              type="text"
              className="w-full px-4 py-2.5 border border-[#e9edf2] rounded-md bg-[#f8fafc] outline-none focus:border-[#2c5a7c] focus:bg-white transition-colors"
              placeholder="Enter your username"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              required
              autoFocus
              disabled={isLoading}
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#64748b] block mb-1.5">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                className="w-full px-4 py-2.5 border border-[#e9edf2] rounded-md bg-[#f8fafc] outline-none focus:border-[#2c5a7c] focus:bg-white transition-colors pr-12"
                placeholder="Enter your password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                disabled={isLoading}
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748b] hover:text-[#1e293b] transition-colors"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isLoading}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button 
            type="submit" 
            className="w-full btn btn-primary justify-center disabled:opacity-70 disabled:cursor-not-allowed"
            disabled={isLoading}
          >
            {isLoading ? (
              <><span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></span> Logging in...</>
            ) : (
              <><LogIn size={16} /> Sign In</>
            )}
          </button>
        </form>

        <div className="mt-4 text-center">
          <button 
            className="text-xs text-[#64748b] hover:text-[#1a3b5c] transition-colors"
            onClick={() => alert('Contact your administrator to reset your password.')}
            disabled={isLoading}
          >
            Forgot password?
          </button>
        </div>

        <div className="mt-6 text-center text-xs text-[#64748b] border-t border-[#e9edf2] pt-4">
          <p>Keys of the Kingdom Ministries – Life in the Spirit Fellowship NTL.</p>
          <p className="mt-1">v1.0 · Privacy-first design</p>
        </div>
      </div>
    </div>
  )
}