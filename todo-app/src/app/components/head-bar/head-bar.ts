import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthorizationService } from '../../services/authorization.service';

@Component({
  imports: [RouterLink],
  selector: 'app-head-bar',
  styleUrl: './head-bar.css',
  templateUrl: './head-bar.html',
})
export class HeadBar {
  private auth = inject(AuthorizationService);
  private router = inject(Router);

  isLoggedIn = this.auth.isLoggedIn;

  /** "Sign out": removes the token and goes back to the sign-in page. */
  signOut(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
