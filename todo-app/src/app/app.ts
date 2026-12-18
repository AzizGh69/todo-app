import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeadBar } from './components/head-bar/head-bar';
import { SoundService } from './services/sound.service';

@Component({
  imports: [RouterOutlet, HeadBar],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
  // quiet click on every button and link of the app
  host: { '(document:click)': 'onClick($event)' },
})
export class App {
  private sound = inject(SoundService);

  onClick(event: MouseEvent): void {
    if ((event.target as Element | null)?.closest('button, a')) {
      this.sound.click();
    }
  }
}
