import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { initFlowbite } from 'flowbite';
import { AppStore } from './store/app.store';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected title = 'doctor-appointment';

  store = inject(AppStore);

  ngOnInit() {
    initFlowbite();
    // Load ALL data once when app starts
    this.store.initializeApp();
  }

  retryLoading() {
    this.store.clearError();
    this.store.initializeApp();
  }

  closeError() {
    this.store.clearError();
  }
}
