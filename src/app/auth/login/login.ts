import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Auth } from '../auth';
import { FormsModule } from '@angular/forms';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-login',
  imports: [
    FormsModule,
    NgIf
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  nni: string = '';
  password: string = '';
  error: string = '';

  constructor(private auth: Auth, private router: Router) {}

  submit() {
    this.auth.login(this.nni, this.password).subscribe({
      next: () => this.router.navigate(['/']),
      error: () => this.error = "Identifiants invalides",
    });
  }
}
