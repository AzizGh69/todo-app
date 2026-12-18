import { Component, ElementRef, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faCircleUser } from '@fortawesome/free-regular-svg-icons';
import { faListCheck, faPlus, faStar, faVolumeHigh, faVolumeXmark } from '@fortawesome/free-solid-svg-icons';
import { AuthorizationService } from '../../services/authorization.service';
import { SoundService } from '../../services/sound.service';

@Component({
  imports: [RouterLink, RouterLinkActive, FontAwesomeModule],
  selector: 'app-head-bar',
  styleUrl: './head-bar.css',
  templateUrl: './head-bar.html',
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'menuOpen.set(false)',
  },
})
export class HeadBar {
  private auth = inject(AuthorizationService);
  private router = inject(Router);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private sound = inject(SoundService);

  isLoggedIn = this.auth.isLoggedIn;
  userLogin = this.auth.userLogin;
  muted = this.sound.muted;
  menuOpen = signal(false);

  faCircleUser = faCircleUser;
  faListCheck = faListCheck;
  faPlus = faPlus;
  faStar = faStar;
  faVolumeHigh = faVolumeHigh;
  faVolumeXmark = faVolumeXmark;

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  toggleSound(): void {
    this.sound.toggleMute();
  }

  /** "Sign out" in the profile menu: removes the token and goes back to the sign-in page. */
  signOut(): void {
    this.menuOpen.set(false);
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  /** Closes the profile menu when clicking anywhere else. */
  onDocumentClick(event: MouseEvent): void {
    const profile = this.host.nativeElement.querySelector('.profile');
    if (this.menuOpen() && profile && !profile.contains(event.target as Node)) {
      this.menuOpen.set(false);
    }
  }
}
