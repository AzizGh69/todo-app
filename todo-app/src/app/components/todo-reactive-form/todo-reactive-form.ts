import { Component, inject, input, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthorizationService } from '../../services/authorization.service';

/** Sign-in page with a reactive form (Figure 7). */
@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-todo-reactive-form',
  styleUrl: './todo-reactive-form.css',
  templateUrl: './todo-reactive-form.html',
})
export class TodoReactiveForm {
  private auth = inject(AuthorizationService);
  private router = inject(Router);

  /** Page asked before being sent to sign in (query param ?returnUrl=). */
  returnUrl = input<string>();

  loginForm = new FormGroup({
    login: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  isLoggedIn = this.auth.isLoggedIn;
  userLogin = this.auth.userLogin;
  sending = signal(false);
  error = signal('');

  /** "Visit as guest": signs in without a login or password. */
  visitAsGuest(): void {
    this.sending.set(true);
    this.error.set('');
    this.auth.loginAsGuest().subscribe({
      next: () => {
        this.sending.set(false);
        this.router.navigateByUrl(this.returnUrl() || '/todos');
      },
      error: () => {
        this.sending.set(false);
        this.error.set('Guest access is not available right now.');
      },
    });
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    const { login, password } = this.loginForm.getRawValue();
    this.sending.set(true);
    this.error.set('');
    this.auth.login(login.trim(), password).subscribe({
      next: () => {
        this.sending.set(false);
        this.loginForm.reset();
        this.router.navigateByUrl(this.returnUrl() || '/todos');
      },
      error: (err: { status?: number }) => {
        this.sending.set(false);
        this.error.set(
          err.status === 401 ? 'Incorrect login or password.' : 'Could not reach the server. Try again later.',
        );
      },
    });
  }
}
