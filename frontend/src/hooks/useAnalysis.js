import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { analyzeJob } from '../api.js'

export function useAnalysis() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [progress, setProgress] = useState(null)

  const PROGRESS_STEPS = [
    'Tokenising job listing…',
    'Running vague language detector…',
    'Checking salary transparency…',
    'Running BERT sentiment model…',
    'Detecting title mismatch…',
    'Scanning red flag keywords…',
    'Aggregating scores…',
  ]

  const run = useCallback(
    async (text) => {
      if (!text || text.trim().length < 50) {
        setError('Please paste at least 50 characters of job listing text.')
        return
      }
      setError(null)
      setLoading(true)

      // Cycle through progress messages while waiting
      let step = 0
      setProgress(PROGRESS_STEPS[0])
      const interval = setInterval(() => {
        step = Math.min(step + 1, PROGRESS_STEPS.length - 1)
        setProgress(PROGRESS_STEPS[step])
      }, 600)

      try {
        const result = await analyzeJob(text.trim())
        clearInterval(interval)
        navigate('/results', { state: { result, text: text.trim() } })
      } catch (err) {
        clearInterval(interval)
        setError(
          err.response?.data?.detail ||
            'Could not reach the API. Make sure the backend is running on port 8000.'
        )
      } finally {
        setLoading(false)
        setProgress(null)
      }
    },
    [navigate]
  )

  return { run, loading, error, setError, progress }
}
