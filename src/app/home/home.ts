import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Auth } from '../auth/auth';
import { NgIf, DatePipe } from '@angular/common';

@Component({
  selector: 'app-home',
  imports: [NgIf, DatePipe],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home implements OnInit {
  isLoggedIn = false;
  userInfo: any = null;

  constructor(
    private router: Router,
    private auth: Auth
  ) {}

  ngOnInit() {
    this.checkAuthStatus();
  }

  checkAuthStatus() {
    this.isLoggedIn = this.auth.isLoggedIn();
    if (this.isLoggedIn) {
      this.userInfo = this.auth.getUserInfo();
    }
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }

  logout() {
    this.auth.logout();
    this.isLoggedIn = false;
    this.userInfo = null;
    // Optionnel : rediriger vers login
    // this.router.navigate(['/login']);
  }
}
