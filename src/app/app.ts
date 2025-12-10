import { Component } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { Navbar } from "./features/layouts/navbar/navbar";
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ButtonModule, Navbar,RouterOutlet], // Import PrimeNG Button
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  title = 'my-app';
}