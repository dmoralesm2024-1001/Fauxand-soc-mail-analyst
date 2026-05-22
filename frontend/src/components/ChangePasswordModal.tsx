import { useState } from 'react'
import { X, Lock, Eye, EyeOff, CheckCircle, AlertCircle, ShieldCheck } from 'lucide-react'
import { authApi } from '../services/api'

interface Props {
  onClose: () => void
}

interface PasswordRule {
  label: string
  test: (v: string) => boolean
}

const RULES: PasswordRule[] = [
  { label: 'Mínimo 8 caracteres',        test: v => v.length >= 8 },
  { label: 'Al menos una mayúscula',     test: v => /[A-Z]/.test(v) },
  { label: 'Al menos una minúscula',     test: v => /[a-z]/.test(v) },
  { label: 'Al menos un número',         test: v => /\d/.test(v) },
  { label: 'Al menos un carácter especial (!@#$%...)', test: v => /[!@#$%^&*()\-_=+\[\]{}|;:'",.<>?/`~\\]/.test(v) },
]

function strengthLevel(password: string): { score: number; label: string; color: string } {
  const passed = RULES.filter(r => r.test(password)).length
  if (passed <= 1) return { score: passed, label: 'Muy débil', color: 'bg-accent-red' }
  if (passed === 2) return { score: passed, label: 'Débil',    color: 'bg-accent-orange' }
  if (passed === 3) return { score: passed, label: 'Media',    color: 'bg-accent-yellow' }
  if (passed === 4) return { score: passed, label: 'Fuerte',   color: 'bg-accent-blue' }
  return { score: passed, label: 'Muy fuerte', color: 'bg-accent-green' }
}

export default function ChangePasswordModal({ onClose }: Props) {
  const [current, setCurrent]   = useState('')
  const [next, setNext]         = useState('')
  const [confirm, setConfirm]   = useState('')
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNext, setShowNext]       = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')
  const [success, setSuccess]   = useState(false)

  const strength = strengthLevel(next)
  const allRulesPassed = RULES.every(r => r.test(next))
  const confirmMatches = next === confirm && confirm.length > 0
  const canSubmit = current.length > 0 && allRulesPassed && confirmMatches && !loading

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!canSubmit) return
    setError('')
    setLoading(true)
    try {
      await authApi.changePassword(current, next, confirm)
      setSuccess(true)
    } catch (err: any) {
      const detail = err?.response?.data?.detail
      if (Array.isArray(detail)) {
        // Pydantic validation errors
        setError(detail.map((d: any) => d.msg).join('. '))
      } else {
        setError(detail || 'Error al cambiar la contraseña')
      }
    } finally {
      setLoading(false)
    }
  }

  const inputCls = 'w-full bg-surface-secondary border border-surface-border rounded-lg px-3 py-2 text-sm text-ink-primary placeholder-ink-muted focus:outline-none focus:border-accent-blue pr-10'

  function PasswordInput({ value, onChange, show, onToggle, placeholder, autoComplete }: {
    value: string
    onChange: (v: string) => void
    show: boolean
    onToggle: () => void
    placeholder: string
    autoComplete?: string
  }) {
    return (
      <div className="relative">
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={inputCls}
        />
        <button
          type="button"
          onClick={onToggle}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink-primary"
        >
          {show ? <EyeOff size={14} /> : <Eye size={14} />}
        </button>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-surface-panel border border-surface-border rounded-2xl w-full max-w-md shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-surface-border">
          <div className="flex items-center gap-2">
            <ShieldCheck size={18} className="text-accent-blue" />
            <h2 className="text-sm font-bold text-ink-primary">Cambiar contraseña</h2>
          </div>
          <button onClick={onClose} className="text-ink-muted hover:text-ink-primary">
            <X size={16} />
          </button>
        </div>

        {success ? (
          /* ── Éxito ── */
          <div className="px-5 py-8 flex flex-col items-center gap-3 text-center">
            <CheckCircle size={40} className="text-accent-green" />
            <p className="text-sm font-semibold text-ink-primary">Contraseña actualizada correctamente</p>
            <p className="text-xs text-ink-muted">Usa tu nueva contraseña la próxima vez que inicies sesión.</p>
            <button
              onClick={onClose}
              className="mt-2 px-4 py-2 bg-accent-green/10 border border-accent-green/30 text-accent-green text-xs font-semibold rounded-lg hover:bg-accent-green/20 transition-colors"
            >
              Cerrar
            </button>
          </div>
        ) : (
          /* ── Formulario ── */
          <form onSubmit={handleSubmit} className="px-5 py-4 space-y-4">

            {/* Contraseña actual */}
            <div>
              <label className="text-xs font-semibold text-ink-secondary mb-1.5 block">Contraseña actual</label>
              <PasswordInput
                value={current}
                onChange={setCurrent}
                show={showCurrent}
                onToggle={() => setShowCurrent(s => !s)}
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </div>

            {/* Nueva contraseña */}
            <div>
              <label className="text-xs font-semibold text-ink-secondary mb-1.5 block">Nueva contraseña</label>
              <PasswordInput
                value={next}
                onChange={setNext}
                show={showNext}
                onToggle={() => setShowNext(s => !s)}
                placeholder="••••••••"
                autoComplete="new-password"
              />

              {/* Barra de fortaleza */}
              {next.length > 0 && (
                <div className="mt-2">
                  <div className="flex gap-1 mb-1">
                    {[1, 2, 3, 4, 5].map(i => (
                      <div
                        key={i}
                        className={`h-1.5 flex-1 rounded-full transition-all ${i <= strength.score ? strength.color : 'bg-surface-border'}`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-ink-muted">{strength.label}</p>
                </div>
              )}

              {/* Checklist de reglas */}
              {next.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {RULES.map(rule => {
                    const ok = rule.test(next)
                    return (
                      <li key={rule.label} className={`flex items-center gap-1.5 text-xs ${ok ? 'text-accent-green' : 'text-ink-muted'}`}>
                        {ok
                          ? <CheckCircle size={11} className="flex-shrink-0" />
                          : <div className="w-2.5 h-2.5 rounded-full border border-ink-muted flex-shrink-0" />
                        }
                        {rule.label}
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>

            {/* Confirmar */}
            <div>
              <label className="text-xs font-semibold text-ink-secondary mb-1.5 block">Confirmar nueva contraseña</label>
              <PasswordInput
                value={confirm}
                onChange={setConfirm}
                show={showConfirm}
                onToggle={() => setShowConfirm(s => !s)}
                placeholder="••••••••"
                autoComplete="new-password"
              />
              {confirm.length > 0 && (
                <p className={`text-xs mt-1 flex items-center gap-1 ${confirmMatches ? 'text-accent-green' : 'text-accent-red'}`}>
                  {confirmMatches
                    ? <><CheckCircle size={11} /> Las contraseñas coinciden</>
                    : <><AlertCircle size={11} /> Las contraseñas no coinciden</>
                  }
                </p>
              )}
            </div>

            {/* Error del servidor */}
            {error && (
              <div className="flex items-start gap-2 bg-accent-red/10 border border-accent-red/30 rounded-lg px-3 py-2">
                <AlertCircle size={13} className="text-accent-red mt-0.5 flex-shrink-0" />
                <p className="text-xs text-accent-red">{error}</p>
              </div>
            )}

            {/* Botones */}
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2 text-xs font-semibold text-ink-muted bg-surface-secondary border border-surface-border rounded-lg hover:bg-surface-border transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={!canSubmit}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                  canSubmit
                    ? 'bg-accent-blue text-white hover:bg-accent-blue/90'
                    : 'bg-surface-secondary text-ink-muted cursor-not-allowed'
                }`}
              >
                {loading
                  ? <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : <Lock size={12} />
                }
                {loading ? 'Guardando...' : 'Cambiar contraseña'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
