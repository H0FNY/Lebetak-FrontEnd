import { Component } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { Navbar } from "./features/layouts/navbar/navbar";

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ButtonModule, Navbar], // Import PrimeNG Button
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  title = 'my-app';
}