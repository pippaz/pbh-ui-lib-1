import { Observable } from 'rxjs';
import { AuthUser } from './auth.context';

export interface AuthCredentials { username: string; password: string }

export abstract class AuthService {
  abstract initialize(): Observable<void>;
  abstract login(credentials?: AuthCredentials): Observable<AuthUser | null>;
  abstract logout(): Observable<void>;
  abstract getAccessToken(resource?: 'api' | 'graph'): Observable<string | null>;
  abstract isAuthenticated(): boolean;
}
