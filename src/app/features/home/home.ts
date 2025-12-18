import { Component } from '@angular/core';
import { signal } from '@angular/core';
@Component({
  selector: 'app-home',
  templateUrl: './home.html',
  standalone: true
})
export class HomeComponent {
  readonly homeImage = signal('assets/images/SearchForEmployee.png');
}