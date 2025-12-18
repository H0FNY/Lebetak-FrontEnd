import { Component, signal } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-register-landing',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './register-landing.html',
  styleUrls: ['./register-landing.scss']
})
export class RegisterLandingComponent {
  constructor(private router: Router) {}  // i injected router to use it later on in my navigateTo function 

readonly workerImage = signal('assets/images/worker.jpg');
readonly ownerImage = signal('assets/images/ownerimage.png');
readonly userImage = signal('assets/images/Sample_User_Icon.png');

  navigateTo(role: 'worker' | 'owner' | 'user') {
    this.router.navigate(['register', role]);
  }

}