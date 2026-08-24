import { env, getApiUrl } from '@/config/env'

export interface SecurityEvent {
  type: 'auth_login' | 'auth_logout' | 'auth_register' | 'auth_failed' | 'rate_limit' | 'password_change' | 'unauthorized_access'
  userId?: string
  email?: string
  ip?: string
  userAgent?: string
  timestamp: number
  details: Record<string, unknown>
}

class SecurityLogger {
  log(event: Omit<SecurityEvent, 'timestamp' | 'ip' | 'userAgent'>): void {
    const securityEvent: SecurityEvent = {
      ...event,
      timestamp: Date.now(),
      ip: this.getIP(),
      userAgent: navigator.userAgent
    }

    // In production, send to server
    this.sendToServer(securityEvent)

    // Store locally for debugging
    this.persistLocally(securityEvent)
  }

  private getIP(): string {
    // In real app, IP comes from server headers
    // For client-side, we can't access real IP
    return 'client-side'
  }

  private sendToServer(event: SecurityEvent): void {
    if (!env.apiUrl || !env.isProd) return

    fetch(getApiUrl('api/security/events'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
    }).catch(() => {
      // Silent fail to avoid breaking app
    })
  }

  private persistLocally(event: SecurityEvent): void {
    try {
      const stored = localStorage.getItem('security_events')
      const events: SecurityEvent[] = stored ? JSON.parse(stored) : []
      events.push(event)
      
      if (events.length > 1000) {
        events.splice(0, events.length - 1000)
      }
      
      localStorage.setItem('security_events', JSON.stringify(events))
    } catch {
      // Silent fail - security logging should not break app
    }
  }
}

export const securityLogger = new SecurityLogger()
